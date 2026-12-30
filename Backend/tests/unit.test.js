import test from "node:test";
import assert from "node:assert/strict";

import {
  createRateLimiter,
  emailKey,
} from "../src/middlewares/rateLimit.middleware.js";
import {
  accessCookieOptions,
  refreshCookieOptions,
  clearCookieOptions,
} from "../src/utils/cookieOptions.js";
import { assertObjectId } from "../src/utils/validate.js";

const runLimiter = (limiter, req) => {
  const res = { headers: {}, setHeader(k, v) { this.headers[k] = v; } };
  let result = "ok";
  limiter(req, res, (err) => {
    if (err) result = err.statusCode;
  });
  return result;
};

test("rate limiter allows up to max, then answers 429", () => {
  const limiter = createRateLimiter({
    name: "unit-basic",
    windowMs: 60_000,
    max: 2,
  });
  const req = { ip: "10.0.0.1" };
  assert.equal(runLimiter(limiter, req), "ok");
  assert.equal(runLimiter(limiter, req), "ok");
  assert.equal(runLimiter(limiter, req), 429);
});

test("rate limiter counts per email when emailKey is used", () => {
  const limiter = createRateLimiter({
    name: "unit-email",
    windowMs: 60_000,
    max: 1,
    key: emailKey,
  });
  const a = { ip: "10.0.0.2", body: { email: "A@Example.com" } };
  const b = { ip: "10.0.0.2", body: { email: "b@example.com" } };
  assert.equal(runLimiter(limiter, a), "ok");
  assert.equal(runLimiter(limiter, a), 429);
  assert.equal(runLimiter(limiter, b), "ok");
});

test("cookie options carry sameSite and maxAge from the env", () => {
  process.env.ACCESS_TOKEN_EXPIRY = "15m";
  process.env.REFRESH_TOKEN_EXPIRY = "7d";
  assert.equal(accessCookieOptions().maxAge, 15 * 60 * 1000);
  assert.equal(refreshCookieOptions().maxAge, 7 * 24 * 60 * 60 * 1000);
  assert.equal(accessCookieOptions().sameSite, "lax");
  assert.equal(clearCookieOptions().maxAge, undefined);
});

test("assertObjectId rejects a bad id with 400", () => {
  assert.throws(
    () => assertObjectId("not-an-id", "room id"),
    (err) => err.statusCode === 400
  );
  assert.doesNotThrow(() =>
    assertObjectId("64b7f9f9f9f9f9f9f9f9f9f9", "room id")
  );
});
