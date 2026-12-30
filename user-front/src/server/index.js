import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import Razorpay from "razorpay";
import { createApp } from "./app.js";
import { loadConfig } from "./config.js";

const config = loadConfig();
const supabase = config.supabaseReady
  ? createClient(config.supabaseUrl, config.supabaseServiceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    })
  : null;
const razorpay = config.razorpayReady
  ? new Razorpay({
      key_id: config.razorpayKeyId,
      key_secret: config.razorpayKeySecret
    })
  : null;
const app = createApp({ supabase, razorpay, config });

app.listen(config.port, () => {
  console.log(`Bazaaro API listening on http://localhost:${config.port}`);
  if (!config.supabaseReady) {
    console.warn("Supabase is not configured; data routes will return 503.");
  }
  if (!config.razorpayReady) {
    console.warn("Razorpay is not configured; checkout will return 503.");
  }
});
