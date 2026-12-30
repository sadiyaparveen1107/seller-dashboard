import { createHmac, timingSafeEqual } from "node:crypto";

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function calculateCheckoutTotals(items, config) {
  if (!items.length) {
    throw new HttpError(409, "Your cart is empty.");
  }

  let subtotalCents = 0;
  for (const item of items) {
    const product = item.products;
    if (
      !product ||
      !product.active ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 99
    ) {
      throw new HttpError(409, "A product in your cart is no longer available.");
    }
    if (product.currency.toUpperCase() !== config.paymentCurrency) {
      throw new HttpError(409, "Your cart contains products in a different currency.");
    }
    if (item.quantity > product.stock) {
      throw new HttpError(409, `${product.name} does not have enough stock.`);
    }
    subtotalCents += product.price_cents * item.quantity;
    if (!Number.isSafeInteger(subtotalCents)) {
      throw new HttpError(409, "Your cart total is too large to check out.");
    }
  }

  const shippingCents =
    subtotalCents >= config.freeShippingThresholdCents
      ? 0
      : config.shippingFeeCents;
  const taxCents = Math.round((subtotalCents * config.taxRateBps) / 10000);
  return {
    subtotalCents,
    shippingCents,
    taxCents,
    amountCents: subtotalCents + shippingCents + taxCents
  };
}

function safeEqualHex(expectedHex, actualHex) {
  if (
    typeof expectedHex !== "string" ||
    typeof actualHex !== "string" ||
    !/^[a-f\d]+$/i.test(expectedHex) ||
    !/^[a-f\d]+$/i.test(actualHex)
  ) {
    return false;
  }
  const expected = Buffer.from(expectedHex, "hex");
  const actual = Buffer.from(actualHex, "hex");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function verifyPaymentSignature(orderId, paymentId, signature, secret) {
  if (!orderId || !paymentId || !signature || !secret) {
    return false;
  }
  const expected = createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  return safeEqualHex(expected, signature);
}

export function verifyWebhookSignature(rawBody, signature, secret) {
  if (!Buffer.isBuffer(rawBody) || !signature || !secret) {
    return false;
  }
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  return safeEqualHex(expected, signature);
}
