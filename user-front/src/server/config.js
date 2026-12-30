import { z } from "zod";

const Environment = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  FRONTEND_ORIGIN: z.string().default("http://localhost:5173"),
  SUPABASE_URL: z.string().default(""),
  SUPABASE_SERVICE_ROLE_KEY: z.string().default(""),
  RAZORPAY_KEY_ID: z.string().default(""),
  RAZORPAY_KEY_SECRET: z.string().default(""),
  RAZORPAY_WEBHOOK_SECRET: z.string().default(""),
  PAYMENT_CURRENCY: z.string().regex(/^[A-Za-z]{3}$/).default("USD"),
  FREE_SHIPPING_THRESHOLD_CENTS: z.coerce.number().int().min(0).default(3500),
  SHIPPING_FEE_CENTS: z.coerce.number().int().min(0).default(599),
  TAX_RATE_BPS: z.coerce.number().int().min(0).max(10000).default(0)
});

export function loadConfig(source = process.env) {
  const parsed = Environment.parse(source);
  const frontendOrigins = parsed.FRONTEND_ORIGIN
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (parsed.SUPABASE_URL) {
    new URL(parsed.SUPABASE_URL);
  }

  return {
    port: parsed.PORT,
    frontendOrigins,
    supabaseUrl: parsed.SUPABASE_URL,
    supabaseServiceRoleKey: parsed.SUPABASE_SERVICE_ROLE_KEY,
    razorpayKeyId: parsed.RAZORPAY_KEY_ID,
    razorpayKeySecret: parsed.RAZORPAY_KEY_SECRET,
    razorpayWebhookSecret: parsed.RAZORPAY_WEBHOOK_SECRET,
    paymentCurrency: parsed.PAYMENT_CURRENCY.toUpperCase(),
    freeShippingThresholdCents: parsed.FREE_SHIPPING_THRESHOLD_CENTS,
    shippingFeeCents: parsed.SHIPPING_FEE_CENTS,
    taxRateBps: parsed.TAX_RATE_BPS,
    supabaseReady: Boolean(
      parsed.SUPABASE_URL &&
        parsed.SUPABASE_SERVICE_ROLE_KEY
    ),
    razorpayReady: Boolean(parsed.RAZORPAY_KEY_ID && parsed.RAZORPAY_KEY_SECRET)
  };
}
