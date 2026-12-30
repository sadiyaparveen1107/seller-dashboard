import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import { createApp } from "./app.js";

const config = {
  frontendOrigins: ["http://localhost:5173"],
  supabaseReady: false,
  razorpayReady: false,
  razorpayWebhookSecret: ""
};

async function startTestServer(t) {
  const server = createApp({ supabase: null, razorpay: null, config }).listen(0);
  await once(server, "listening");
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));
  return `http://127.0.0.1:${server.address().port}`;
}

test("health reports configured integrations without exposing credentials", async (t) => {
  const baseUrl = await startTestServer(t);
  const response = await fetch(`${baseUrl}/api/health`);
  const payload = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(payload, {
    status: "ok",
    integrations: {
      supabase: false,
      razorpay: false,
      razorpayWebhook: false
    }
  });
});

test("commerce endpoints return an explicit setup error when Supabase is absent", async (t) => {
  const baseUrl = await startTestServer(t);
  const response = await fetch(`${baseUrl}/api/products`);

  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), {
    error: "Supabase is not configured on the server."
  });
});

test("private commerce routes reject requests without a verified Supabase session", async (t) => {
  const supabase = {
    auth: {
      getUser: async () => ({ data: { user: null }, error: new Error("invalid token") })
    }
  };
  const server = createApp({
    supabase,
    razorpay: null,
    config: { ...config, supabaseReady: true }
  }).listen(0);
  await once(server, "listening");
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  const response = await fetch(`${baseUrl}/api/cart`, {
    headers: { Authorization: "Bearer invalid" }
  });
  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), {
    error: "Your session has expired. Sign in again."
  });
});

test("profile onboarding saves a validated name and marks the profile complete", async (t) => {
  const updatedProfile = {
    id: "1f2c7658-0ef7-41a6-bf72-47ce339d8844",
    full_name: "Taylor Example",
    onboarding_complete: true
  };
  let savedChanges;
  const profileQuery = {
    update(changes) {
      savedChanges = changes;
      return this;
    },
    eq() {
      return this;
    },
    select() {
      return this;
    },
    single: async () => ({ data: updatedProfile, error: null })
  };
  const supabase = {
    auth: {
      getUser: async () => ({
        data: {
          user: {
            id: updatedProfile.id,
            email: "taylor@example.com",
            user_metadata: {}
          }
        },
        error: null
      })
    },
    from(table) {
      assert.equal(table, "profiles");
      return profileQuery;
    }
  };
  const server = createApp({
    supabase,
    razorpay: null,
    config: { ...config, supabaseReady: true }
  }).listen(0);
  await once(server, "listening");
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/me`, {
    method: "PATCH",
    headers: {
      Authorization: "Bearer valid",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ fullName: " Taylor Example " })
  });

  assert.equal(response.status, 200);
  assert.equal(savedChanges.full_name, "Taylor Example");
  assert.equal(savedChanges.onboarding_complete, true);
  assert.ok(Number.isFinite(Date.parse(savedChanges.updated_at)));
  assert.deepEqual(await response.json(), {
    user: {
      id: updatedProfile.id,
      email: "taylor@example.com",
      fullName: "Taylor Example",
      onboardingComplete: true
    }
  });
});
