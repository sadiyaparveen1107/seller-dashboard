import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import {
  calculateCheckoutTotals,
  HttpError,
  verifyPaymentSignature,
  verifyWebhookSignature
} from "./commerce.js";

const config = {
  paymentCurrency: "USD",
  freeShippingThresholdCents: 3500,
  shippingFeeCents: 599,
  taxRateBps: 825
};

test("checkout totals use server prices, free shipping threshold, and tax", () => {
  const totals = calculateCheckoutTotals(
    [
      {
        quantity: 2,
        products: {
          active: true,
          currency: "USD",
          name: "Headphones",
          price_cents: 29800,
          stock: 5
        }
      }
    ],
    config
  );

  assert.deepEqual(totals, {
    subtotalCents: 59600,
    shippingCents: 0,
    taxCents: 4917,
    amountCents: 64517
  });
});

test("checkout rejects empty carts, out-of-stock items, and currency mismatches", () => {
  assert.throws(
    () => calculateCheckoutTotals([], config),
    (error) => error instanceof HttpError && error.status === 409
  );
  assert.throws(
    () =>
      calculateCheckoutTotals(
        [
          {
            quantity: 2,
            products: {
              active: true,
              currency: "USD",
              name: "Headphones",
              price_cents: 100,
              stock: 1
            }
          }
        ],
        config
      ),
    /does not have enough stock/
  );
  assert.throws(
    () =>
      calculateCheckoutTotals(
        [
          {
            quantity: 1,
            products: {
              active: true,
              currency: "INR",
              name: "Headphones",
              price_cents: 100,
              stock: 1
            }
          }
        ],
        config
      ),
    /different currency/
  );
});

test("payment and webhook signatures are verified against their exact payloads", () => {
  const secret = "test-secret";
  const paymentSignature = createHmac("sha256", secret)
    .update("order_1|pay_1")
    .digest("hex");
  const rawBody = Buffer.from('{"event":"payment.captured"}');
  const webhookSignature = createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");

  assert.equal(
    verifyPaymentSignature("order_1", "pay_1", paymentSignature, secret),
    true
  );
  assert.equal(
    verifyPaymentSignature("order_1", "pay_2", paymentSignature, secret),
    false
  );
  assert.equal(
    verifyWebhookSignature(rawBody, webhookSignature, secret),
    true
  );
  assert.equal(verifyWebhookSignature(Buffer.from("tampered"), webhookSignature, secret), false);
  assert.equal(verifyWebhookSignature(rawBody, "not-a-signature", secret), false);
});
