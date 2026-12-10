import assert from "node:assert/strict";
import test from "node:test";

test("supports human-readable JWT and cookie expiration values", async () => {
  process.env.JWT_ACCESS_EXPIRE = "15m";
  process.env.JWT_REFRESH_EXPIRE = "7d";
  process.env.JWT_COOKIE_EXPIRE = "30m";
  const { authConfig } = await import("../src/config/auth.config.js?duration-test");

  assert.equal(authConfig.accessTokenTtlSeconds, 900);
  assert.equal(authConfig.refreshTokenTtlSeconds, 604800);
  assert.equal(authConfig.accessCookieTtlSeconds, 1800);
});

test("rejects malformed expiration values instead of silently using defaults", async () => {
  process.env.JWT_ACCESS_EXPIRE = "forever";
  await assert.rejects(
    import("../src/config/auth.config.js?invalid-duration-test"),
    /Invalid duration value/,
  );
  delete process.env.JWT_ACCESS_EXPIRE;
});
