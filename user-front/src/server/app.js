import cors from "cors";
import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import { z } from "zod";
import {
  calculateCheckoutTotals,
  HttpError,
  verifyPaymentSignature,
  verifyWebhookSignature
} from "./commerce.js";

const productColumns =
  "id,slug,name,description,category,price_cents,compare_at_cents,currency,image_url,stock,active";
const cartItemInput = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().min(1).max(99)
});
const cartQuantityInput = z.object({
  quantity: z.number().int().min(1).max(99)
});
const paymentInput = z.object({
  razorpay_order_id: z.string().min(1).max(80),
  razorpay_payment_id: z.string().min(1).max(80),
  razorpay_signature: z.string().regex(/^[a-f\d]{64}$/i)
});
const addressInput = z.object({
  recipient: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(/^[+()\d .-]{7,24}$/),
  address_line1: z.string().trim().min(3).max(160),
  address_line2: z.string().trim().max(160).default(""),
  city: z.string().trim().min(2).max(100),
  region: z.string().trim().min(2).max(100),
  postal_code: z.string().trim().min(2).max(20),
  country_code: z.string().trim().regex(/^[A-Za-z]{2}$/).transform((value) => value.toUpperCase())
});
const profileInput = z.object({
  fullName: z.string().trim().min(2).max(100)
});
const checkoutInput = z.object({
  addressId: z.string().uuid()
});
const orderNumberInput = z.string().regex(/^BZR-[A-F\d]{8}$/i);

function requireIntegration(ready, name) {
  if (!ready) {
    throw new HttpError(503, `${name} is not configured on the server.`);
  }
}

function reportDatabaseError(error, operation) {
  console.error(`Supabase ${operation} failed`, error);
  if (error?.message?.includes("CHECKOUT_ALREADY_PENDING")) {
    throw new HttpError(409, "Finish or wait for your active checkout before changing the cart.");
  }
  if (error?.message?.includes("INVALID_QUANTITY")) {
    throw new HttpError(400, "Cart quantity must be between 1 and 99.");
  }
  if (error?.message?.includes("INSUFFICIENT_STOCK")) {
    throw new HttpError(409, "One or more items no longer have enough stock.");
  }
  if (error?.message?.includes("CART_IS_EMPTY")) {
    throw new HttpError(409, "Your cart is empty.");
  }
  if (error?.message?.includes("PRODUCT_UNAVAILABLE")) {
    throw new HttpError(404, "This product is no longer available.");
  }
  if (error?.message?.includes("ORDER_NOT_PAYABLE")) {
    throw new HttpError(409, "This order is no longer payable.");
  }
  throw new HttpError(500, "The request could not be completed.");
}

function checkoutPayload(order, razorpayOrderId, config, user) {
  return {
    orderId: order.id,
    orderNumber: order.order_number,
    razorpayOrderId,
    keyId: config.razorpayKeyId,
    amount: order.amount_cents,
    currency: order.currency,
    subtotalCents: order.subtotal_cents,
    shippingCents: order.shipping_cents,
    taxCents: order.tax_cents,
    shippingAddress: order.shipping_address,
    expiresAt: order.expires_at,
    prefill: {
      name: user.user_metadata?.full_name ?? "",
      email: user.email ?? ""
    }
  };
}

async function ensureCartEditable(supabase, userId) {
  const { error: expiryError } = await supabase.rpc("release_expired_orders");
  if (expiryError) {
    reportDatabaseError(expiryError, "expired order cleanup");
  }
  const { data, error } = await supabase
    .from("orders")
    .select("id")
    .eq("user_id", userId)
    .eq("status", "pending")
    .limit(1)
    .maybeSingle();
  if (error) {
    reportDatabaseError(error, "pending order lookup");
  }
  if (data) {
    throw new HttpError(
      409,
      "Finish or wait for your active checkout before changing the cart."
    );
  }
}

function validateInput(schema, input) {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new HttpError(400, result.error.issues[0]?.message ?? "Invalid request.");
  }
  return result.data;
}

function createAuthMiddleware(supabase, config) {
  return async (req, _res, next) => {
    try {
      requireIntegration(config.supabaseReady, "Supabase");
      const authorization = req.get("authorization") ?? "";
      const token = authorization.match(/^Bearer\s+(.+)$/i)?.[1];
      if (!token) {
        throw new HttpError(401, "Sign in to continue.");
      }

      const { data, error } = await supabase.auth.getUser(token);
      if (error || !data.user) {
        throw new HttpError(401, "Your session has expired. Sign in again.");
      }
      req.user = data.user;
      next();
    } catch (error) {
      next(error);
    }
  };
}

async function findOrder(supabase, orderNumber, userId) {
  const { data, error } = await supabase
    .from("orders")
    .select(
      "id,order_number,status,subtotal_cents,shipping_cents,tax_cents,amount_cents,currency,shipping_address,razorpay_order_id,expires_at,created_at,paid_at,order_items(product_name,unit_price_cents,quantity)"
    )
    .eq("order_number", orderNumber)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) {
    reportDatabaseError(error, "order lookup");
  }
  return data;
}

export function createApp({ supabase, razorpay, config }) {
  const app = express();
  const authenticate = createAuthMiddleware(supabase, config);
  const checkoutLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false
  });
  const allowedOrigins = new Set(config.frontendOrigins);

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.has(origin)) {
          callback(null, true);
          return;
        }
        callback(new HttpError(403, "This origin is not allowed."));
      }
    })
  );

  app.post(
    "/api/payments/razorpay/webhook",
    express.raw({ type: "application/json", limit: "64kb" }),
    async (req, res, next) => {
      try {
        requireIntegration(config.supabaseReady, "Supabase");
        if (!config.razorpayWebhookSecret) {
          throw new HttpError(503, "Razorpay webhooks are not configured.");
        }
        const signature = req.get("x-razorpay-signature");
        if (
          !verifyWebhookSignature(
            req.body,
            signature,
            config.razorpayWebhookSecret
          )
        ) {
          throw new HttpError(400, "Invalid payment webhook signature.");
        }

        let event;
        try {
          event = JSON.parse(req.body.toString("utf8"));
        } catch {
          throw new HttpError(400, "Webhook body must be valid JSON.");
        }
        if (!event || typeof event.event !== "string") {
          throw new HttpError(400, "Webhook event is invalid.");
        }
        const payment =
          event.payload?.payment?.entity ??
          event.payload?.order?.entity?.payments?.[0];
        if (
          event.event === "payment.captured" ||
          event.event === "order.paid"
        ) {
          if (!payment?.order_id || !payment?.id) {
            throw new HttpError(400, "Payment event is missing its order details.");
          }
          const { data: order, error } = await supabase
            .from("orders")
            .select("id,status,amount_cents,currency,razorpay_order_id,razorpay_payment_id")
            .eq("razorpay_order_id", payment.order_id)
            .maybeSingle();
          if (error) {
            reportDatabaseError(error, "webhook order lookup");
          }
          if (!order) {
            res.status(200).json({ received: true });
            return;
          }
          if (
            Number(payment.amount) !== order.amount_cents ||
            payment.currency !== order.currency
          ) {
            throw new HttpError(400, "Payment amount does not match the order.");
          }
          if (
            order.status === "paid" &&
            order.razorpay_payment_id !== payment.id
          ) {
            throw new HttpError(409, "A different payment is already recorded for this order.");
          }
          if (order.status !== "paid") {
            const { error: expiryError } = await supabase.rpc(
              "release_expired_orders"
            );
            if (expiryError) {
              reportDatabaseError(expiryError, "webhook order expiry check");
            }
            const { error: updateError } = await supabase.rpc("mark_order_paid", {
              p_order_id: order.id,
              p_payment_id: payment.id
            });
            if (updateError) {
              reportDatabaseError(updateError, "webhook payment confirmation");
            }
          }
        }
        res.status(200).json({ received: true });
      } catch (error) {
        next(error);
      }
    }
  );

  app.use(express.json({ limit: "32kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      integrations: {
        supabase: config.supabaseReady,
        razorpay: config.razorpayReady,
        razorpayWebhook: Boolean(config.razorpayWebhookSecret)
      }
    });
  });

  app.get("/api/products", async (req, res, next) => {
    try {
      requireIntegration(config.supabaseReady, "Supabase");
      const query = z.string().trim().max(100).safeParse(req.query.q ?? "");
      if (!query.success) {
        throw new HttpError(400, "Search query must be 100 characters or fewer.");
      }
      const { data, error } = await supabase
        .from("products")
        .select(productColumns)
        .eq("active", true)
        .order("name")
        .limit(100);
      if (error) {
        reportDatabaseError(error, "product list");
      }

      const term = query.data.toLocaleLowerCase();
      const category =
        typeof req.query.category === "string"
          ? req.query.category.toLocaleLowerCase()
          : "";
      let products = (data ?? []).filter((product) => {
        const text = `${product.name} ${product.description} ${product.category}`.toLocaleLowerCase();
        return (
          (!term || text.includes(term)) &&
          (!category || product.category.toLocaleLowerCase() === category)
        );
      });

      if (req.query.sort === "price_asc") {
        products = products.sort((a, b) => a.price_cents - b.price_cents);
      } else if (req.query.sort === "price_desc") {
        products = products.sort((a, b) => b.price_cents - a.price_cents);
      }
      res.json({ products });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/products/:slug", async (req, res, next) => {
    try {
      requireIntegration(config.supabaseReady, "Supabase");
      const slug = validateInput(
        z.string().regex(/^[a-z0-9-]{1,100}$/),
        req.params.slug
      );
      const { data, error } = await supabase
        .from("products")
        .select(productColumns)
        .eq("slug", slug)
        .eq("active", true)
        .maybeSingle();
      if (error) {
        reportDatabaseError(error, "product detail");
      }
      if (!data) {
        throw new HttpError(404, "Product not found.");
      }
      res.json({ product: data });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/me", authenticate, async (req, res, next) => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("id,full_name,onboarding_complete,created_at")
        .eq("id", req.user.id)
        .maybeSingle();
      if (error) {
        reportDatabaseError(error, "profile lookup");
      }
      res.json({
        user: {
          id: req.user.id,
          email: req.user.email,
          fullName: data?.full_name ?? req.user.user_metadata?.full_name ?? "",
          onboardingComplete: data?.onboarding_complete ?? false
        }
      });
    } catch (error) {
      next(error);
    }
  });

  app.patch("/api/me", authenticate, async (req, res, next) => {
    try {
      const { fullName } = validateInput(profileInput, req.body);
      const { data, error } = await supabase
        .from("profiles")
        .update({
          full_name: fullName,
          onboarding_complete: true,
          updated_at: new Date().toISOString()
        })
        .eq("id", req.user.id)
        .select("id,full_name,onboarding_complete")
        .single();
      if (error) {
        reportDatabaseError(error, "profile onboarding");
      }
      res.json({
        user: {
          id: data.id,
          email: req.user.email,
          fullName: data.full_name,
          onboardingComplete: data.onboarding_complete
        }
      });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/cart", authenticate, async (req, res, next) => {
    try {
      const { data, error } = await supabase
        .from("cart_items")
        .select(
          "product_id,quantity,products!inner(id,slug,name,description,category,price_cents,compare_at_cents,currency,image_url,stock,active)"
        )
        .eq("user_id", req.user.id)
        .eq("products.active", true)
        .order("updated_at", { ascending: false });
      if (error) {
        reportDatabaseError(error, "cart lookup");
      }
      res.json({ items: data ?? [] });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/addresses", authenticate, async (req, res, next) => {
    try {
      const { data, error } = await supabase
        .from("addresses")
        .select(
          "id,recipient,phone,address_line1,address_line2,city,region,postal_code,country_code,is_default,created_at"
        )
        .eq("user_id", req.user.id)
        .order("is_default", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) {
        reportDatabaseError(error, "address list");
      }
      res.json({ addresses: data ?? [] });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/addresses", authenticate, async (req, res, next) => {
    try {
      const address = validateInput(addressInput, req.body);
      const { data: existing, error: lookupError } = await supabase
        .from("addresses")
        .select("id")
        .eq("user_id", req.user.id)
        .eq("address_line1", address.address_line1)
        .eq("postal_code", address.postal_code)
        .maybeSingle();
      if (lookupError) {
        reportDatabaseError(lookupError, "address lookup");
      }

      const query = existing
        ? supabase
            .from("addresses")
            .update({ ...address, updated_at: new Date().toISOString() })
            .eq("id", existing.id)
            .eq("user_id", req.user.id)
        : supabase.from("addresses").insert({
            ...address,
            user_id: req.user.id,
            is_default: true
          });
      const { data, error } = await query
        .select(
          "id,recipient,phone,address_line1,address_line2,city,region,postal_code,country_code,is_default"
        )
        .single();
      if (error) {
        reportDatabaseError(error, "address save");
      }
      res.status(existing ? 200 : 201).json({ address: data });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/cart/items", authenticate, async (req, res, next) => {
    try {
      await ensureCartEditable(supabase, req.user.id);
      const item = validateInput(cartItemInput, req.body);
      const { error } = await supabase.rpc("add_cart_item", {
        p_user_id: req.user.id,
        p_product_id: item.productId,
        p_quantity: item.quantity
      });
      if (error) {
        reportDatabaseError(error, "cart add");
      }
      const { data, error: cartError } = await supabase
        .from("cart_items")
        .select(
          "product_id,quantity,products!inner(id,slug,name,description,category,price_cents,compare_at_cents,currency,image_url,stock,active)"
        )
        .eq("user_id", req.user.id)
        .eq("product_id", item.productId)
        .single();
      if (cartError) {
        reportDatabaseError(cartError, "cart item read");
      }
      res.status(201).json({ item: data });
    } catch (error) {
      next(error);
    }
  });

  app.put("/api/cart/items/:productId", authenticate, async (req, res, next) => {
    try {
      await ensureCartEditable(supabase, req.user.id);
      const productId = validateInput(z.string().uuid(), req.params.productId);
      const { quantity } = validateInput(cartQuantityInput, req.body);
      const { error: updateError } = await supabase.rpc("set_cart_item", {
        p_user_id: req.user.id,
        p_product_id: productId,
        p_quantity: quantity
      });
      if (updateError) {
        reportDatabaseError(updateError, "cart quantity update");
      }
      const { data, error } = await supabase
        .from("cart_items")
        .select(
          "product_id,quantity,products!inner(id,slug,name,description,category,price_cents,compare_at_cents,currency,image_url,stock,active)"
        )
        .eq("user_id", req.user.id)
        .eq("product_id", productId)
        .maybeSingle();
      if (error) {
        reportDatabaseError(error, "cart quantity update");
      }
      if (!data) {
        throw new HttpError(404, "That item is not in your cart.");
      }
      res.json({ item: data });
    } catch (error) {
      next(error);
    }
  });

  app.delete("/api/cart/items/:productId", authenticate, async (req, res, next) => {
    try {
      await ensureCartEditable(supabase, req.user.id);
      const productId = validateInput(z.string().uuid(), req.params.productId);
      const { error } = await supabase.rpc("remove_cart_item", {
        p_user_id: req.user.id,
        p_product_id: productId
      });
      if (error) {
        reportDatabaseError(error, "cart item removal");
      }
      res.status(204).end();
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/orders", authenticate, async (req, res, next) => {
    try {
      const { data, error } = await supabase
        .from("orders")
        .select(
          "id,order_number,status,subtotal_cents,shipping_cents,tax_cents,amount_cents,currency,shipping_address,created_at,paid_at,order_items(product_name,unit_price_cents,quantity)"
        )
        .eq("user_id", req.user.id)
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) {
        reportDatabaseError(error, "order history");
      }
      res.json({ orders: data ?? [] });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/orders/:orderNumber", authenticate, async (req, res, next) => {
    try {
      const orderNumber = validateInput(orderNumberInput, req.params.orderNumber);
      const order = await findOrder(supabase, orderNumber, req.user.id);
      if (!order) {
        throw new HttpError(404, "Order not found.");
      }
      res.json({ order });
    } catch (error) {
      next(error);
    }
  });

  app.post(
    "/api/checkout/orders",
    authenticate,
    checkoutLimiter,
    async (req, res, next) => {
      try {
        requireIntegration(config.razorpayReady, "Razorpay");
        const { error: expiryError } = await supabase.rpc("release_expired_orders");
        if (expiryError) {
          reportDatabaseError(expiryError, "expired order cleanup");
        }
        const { data: pendingOrder, error: pendingError } = await supabase
          .from("orders")
          .select(
            "id,order_number,subtotal_cents,shipping_cents,tax_cents,amount_cents,currency,shipping_address,expires_at,razorpay_order_id"
          )
          .eq("user_id", req.user.id)
          .eq("status", "pending")
          .maybeSingle();
        if (pendingError) {
          reportDatabaseError(pendingError, "pending checkout lookup");
        }
        if (pendingOrder?.razorpay_order_id) {
          res.json(
            checkoutPayload(
              pendingOrder,
              pendingOrder.razorpay_order_id,
              config,
              req.user
            )
          );
          return;
        }
        if (pendingOrder) {
          throw new HttpError(
            409,
            "Checkout is still being prepared. Please retry in a moment."
          );
        }
        const { addressId } = validateInput(checkoutInput, req.body);
        const { data: address, error: addressError } = await supabase
          .from("addresses")
          .select(
            "id,recipient,phone,address_line1,address_line2,city,region,postal_code,country_code"
          )
          .eq("id", addressId)
          .eq("user_id", req.user.id)
          .maybeSingle();
        if (addressError) {
          reportDatabaseError(addressError, "checkout address lookup");
        }
        if (!address) {
          throw new HttpError(400, "Save a shipping address before checkout.");
        }
        const { data: cartItems, error: cartError } = await supabase
          .from("cart_items")
          .select(
            "product_id,quantity,products!inner(id,name,price_cents,currency,stock,active)"
          )
          .eq("user_id", req.user.id)
          .eq("products.active", true);
        if (cartError) {
          reportDatabaseError(cartError, "checkout cart lookup");
        }
        const totals = calculateCheckoutTotals(cartItems ?? [], config);
        const { data: reservedRows, error: reserveError } = await supabase.rpc(
          "reserve_cart_order",
          {
            p_user_id: req.user.id,
            p_shipping_cents: totals.shippingCents,
            p_tax_cents: totals.taxCents,
            p_currency: config.paymentCurrency,
            p_shipping_address: address
          }
        );
        if (reserveError) {
          if (reserveError.message?.includes("CHECKOUT_ALREADY_PENDING")) {
            const { data: concurrentOrder, error: concurrentError } = await supabase
              .from("orders")
              .select(
                "id,order_number,subtotal_cents,shipping_cents,tax_cents,amount_cents,currency,shipping_address,expires_at,razorpay_order_id"
              )
              .eq("user_id", req.user.id)
              .eq("status", "pending")
              .maybeSingle();
            if (concurrentError) {
              reportDatabaseError(concurrentError, "concurrent checkout lookup");
            }
            if (concurrentOrder?.razorpay_order_id) {
              res.json(
                checkoutPayload(
                  concurrentOrder,
                  concurrentOrder.razorpay_order_id,
                  config,
                  req.user
                )
              );
              return;
            }
            if (concurrentOrder) {
              throw new HttpError(
                409,
                "Checkout is still being prepared. Please retry in a moment."
              );
            }
          }
          reportDatabaseError(reserveError, "checkout reservation");
        }
        const reserved = Array.isArray(reservedRows)
          ? reservedRows[0]
          : reservedRows;
        if (!reserved) {
          throw new HttpError(500, "The order reservation could not be created.");
        }

        let providerOrder;
        try {
          providerOrder = await razorpay.orders.create({
            amount: reserved.amount_cents,
            currency: reserved.currency,
            receipt: reserved.order_number,
            expire_by: Math.floor(Date.parse(reserved.expires_at) / 1000),
            notes: { bazaaro_order_id: reserved.id, user_id: req.user.id }
          });
        } catch (error) {
          const { error: releaseError } = await supabase.rpc(
            "release_reserved_order",
            { p_order_id: reserved.id }
          );
          if (releaseError) {
            console.error("Could not release stock after payment setup failed", releaseError);
          }
          console.error("Razorpay order creation failed", error);
          throw new HttpError(502, "The payment order could not be created. Please try again.");
        }
        if (
          !providerOrder.id ||
          Number(providerOrder.amount) !== reserved.amount_cents ||
          providerOrder.currency !== reserved.currency
        ) {
          const { error: releaseError } = await supabase.rpc("release_reserved_order", {
            p_order_id: reserved.id
          });
          if (releaseError) {
            reportDatabaseError(releaseError, "invalid provider order release");
          }
          throw new HttpError(502, "The payment provider returned an invalid order.");
        }

        const { error: saveOrderError } = await supabase
          .from("orders")
          .update({ razorpay_order_id: providerOrder.id })
          .eq("id", reserved.id);
        if (saveOrderError) {
          const { error: releaseError } = await supabase.rpc(
            "release_reserved_order",
            { p_order_id: reserved.id }
          );
          if (releaseError) {
            console.error("Could not release stock after order save failed", releaseError);
          }
          reportDatabaseError(saveOrderError, "payment order save");
        }

        res.status(201).json(
          checkoutPayload(
            { ...reserved, shipping_address: address },
            providerOrder.id,
            config,
            req.user
          )
        );
      } catch (error) {
        next(error);
      }
    }
  );

  app.post("/api/checkout/verify", authenticate, async (req, res, next) => {
    try {
      requireIntegration(config.razorpayReady, "Razorpay");
      const input = validateInput(paymentInput, req.body);
      const { data: order, error } = await supabase
        .from("orders")
        .select("id,order_number,status,amount_cents,currency,razorpay_order_id,expires_at")
        .eq("razorpay_order_id", input.razorpay_order_id)
        .eq("user_id", req.user.id)
        .maybeSingle();
      if (error) {
        reportDatabaseError(error, "payment order lookup");
      }
      if (!order) {
        throw new HttpError(404, "Order not found.");
      }
      if (order.status === "paid") {
        res.json({ orderNumber: order.order_number, status: order.status });
        return;
      }
      if (order.status !== "pending" || Date.parse(order.expires_at) <= Date.now()) {
        const { error: expiryError } = await supabase.rpc(
          "release_expired_orders"
        );
        if (expiryError) {
          reportDatabaseError(expiryError, "expired order cleanup");
        }
        throw new HttpError(409, "This checkout session expired. Please start again.");
      }
      if (
        !verifyPaymentSignature(
          input.razorpay_order_id,
          input.razorpay_payment_id,
          input.razorpay_signature,
          config.razorpayKeySecret
        )
      ) {
        throw new HttpError(400, "Payment could not be verified.");
      }

      let payment;
      try {
        payment = await razorpay.payments.fetch(input.razorpay_payment_id);
        if (
          payment.status === "authorized" &&
          payment.order_id === order.razorpay_order_id
        ) {
          payment = await razorpay.payments.capture(
            input.razorpay_payment_id,
            order.amount_cents,
            order.currency
          );
        }
      } catch (providerError) {
        console.error("Razorpay payment verification failed", providerError);
        throw new HttpError(502, "Payment status could not be confirmed yet.");
      }

      if (
        payment.order_id !== order.razorpay_order_id ||
        Number(payment.amount) !== order.amount_cents ||
        payment.currency !== order.currency ||
        payment.status !== "captured"
      ) {
        throw new HttpError(409, "Razorpay has not confirmed this payment yet.");
      }

      const { error: paymentError } = await supabase.rpc("mark_order_paid", {
        p_order_id: order.id,
        p_payment_id: input.razorpay_payment_id
      });
      if (paymentError) {
        reportDatabaseError(paymentError, "payment confirmation");
      }
      res.json({ orderNumber: order.order_number, status: "paid" });
    } catch (error) {
      next(error);
    }
  });

  app.post(
    "/api/checkout/orders/:orderId/cancel",
    authenticate,
    async (req, res, next) => {
      try {
        const orderId = validateInput(z.string().uuid(), req.params.orderId);
        const { data: order, error: lookupError } = await supabase
          .from("orders")
          .select("id,user_id,status")
          .eq("id", orderId)
          .eq("user_id", req.user.id)
          .maybeSingle();
        if (lookupError) {
          reportDatabaseError(lookupError, "checkout cancellation lookup");
        }
        if (!order) {
          throw new HttpError(404, "Order not found.");
        }
        if (order.status === "pending") {
          const { error } = await supabase.rpc("release_reserved_order", {
            p_order_id: order.id
          });
          if (error) {
            reportDatabaseError(error, "checkout cancellation");
          }
        }
        res.status(204).end();
      } catch (error) {
        next(error);
      }
    }
  );

  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API route not found." });
  });

  app.use((error, _req, res, _next) => {
    if (res.headersSent) {
      return;
    }
    const isMalformedJson =
      error instanceof SyntaxError && Object.hasOwn(error, "body");
    const status = error instanceof HttpError
      ? error.status
      : isMalformedJson
        ? 400
        : 500;
    if (
      status >= 500 &&
      !(error instanceof HttpError && error.status === 503)
    ) {
      console.error("API request failed", error);
    }
    res.status(status).json({
      error:
        error instanceof HttpError
          ? error.message
          : isMalformedJson
            ? "Request body must be valid JSON."
            : "An unexpected server error occurred."
    });
  });

  return app;
}
