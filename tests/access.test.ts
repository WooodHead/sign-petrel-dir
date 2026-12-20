import test from "node:test";
import assert from "node:assert/strict";
import { createApi } from "../src/worker/api";

test("api health, guest checkout gate, cross-site block, and empty POST logout", async () => {
  const api = createApi();
  const fakeDb = {} as D1Database;
  const env = { DB: fakeDb, SITE_STAGE: "local" };

  const health = await api.request("https://signpetrel.windseed.app/api/health", {}, env);
  assert.equal(health.status, 200);

  const cross = await api.request(
    "https://signpetrel.windseed.app/api/account/logout",
    { method: "POST", headers: { Origin: "https://evil.example" } },
    env,
  );
  assert.equal(cross.status, 403);

  const logout = await api.request(
    "https://signpetrel.windseed.app/api/account/logout",
    { method: "POST", headers: { Origin: "https://signpetrel.windseed.app" } },
    env,
  );
  assert.equal(logout.status, 200);

  const checkout = await api.request(
    "https://signpetrel.windseed.app/api/account/checkout",
    {
      method: "POST",
      headers: { Origin: "https://signpetrel.windseed.app", "Content-Type": "application/json" },
      body: JSON.stringify({ planSlug: "pro" }),
    },
    env,
  );
  assert.equal(checkout.status, 401);
});
