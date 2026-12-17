import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { body, validationResult } from "express-validator";

// Config reads env at import time, so set it before importing app code.
process.env.AUTH_MONGO_URI = "mongodb://localhost:27017/auth_db";
process.env.JWT_SECRET = "test-secret";
process.env.IMAGEKIT_PRIVATE_KEY = "private_test";
process.env.AVATAR_MAX_BYTES = "1024";

const { detectImageType } = await import("../src/utils/imageSignature.js");
const { avatarUpload, verifyImageSignature } = await import("../src/middlewares/upload.middleware.js");
const { default: errorHandler } = await import("../src/middlewares/error.middleware.js");
const { User } = await import("../src/models/user.model.js");
const { updatePasswordValidator, updateProfileValidator } = await import(
  "../src/validators/user.validator.js"
);
const { validateConfig, config } = await import("../src/config/config.js");

test("user model uses the shared collection and supports ImageKit avatars", () => {
  assert.equal(User.collection.name, "users");
  assert.ok(User.schema.path("avatarFileId"));
  assert.ok(User.schema.path("tokenVersion"));
});

const PNG = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  Buffer.alloc(32),
]);
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(32)]);
const WEBP = Buffer.concat([
  Buffer.from("RIFF"),
  Buffer.alloc(4),
  Buffer.from("WEBP"),
  Buffer.alloc(8),
]);

test("detectImageType recognises real image signatures", () => {
  assert.equal(detectImageType(PNG)?.mime, "image/png");
  assert.equal(detectImageType(JPEG)?.mime, "image/jpeg");
  assert.equal(detectImageType(WEBP)?.mime, "image/webp");
  assert.equal(detectImageType(Buffer.from("GIF89a....."))?.mime, "image/gif");
});

test("detectImageType rejects non-images and spoofed files", () => {
  assert.equal(detectImageType(Buffer.from("<script>alert(1)</script>")), null);
  assert.equal(detectImageType(Buffer.from("%PDF-1.7")), null);
  assert.equal(detectImageType(Buffer.alloc(0)), null);
  assert.equal(detectImageType("not a buffer"), null);
});

test("validateConfig reports missing variables", () => {
  const original = config.imagekit.privateKey;
  config.imagekit.privateKey = "";
  assert.throws(() => validateConfig(), /IMAGEKIT_PRIVATE_KEY/);
  config.imagekit.privateKey = original;
  assert.doesNotThrow(() => validateConfig());
});

const runValidators = async (validators, reqBody) => {
  const req = { body: reqBody, params: {}, query: {}, headers: {}, cookies: {} };
  for (const validator of validators) await validator.run(req);
  return validationResult(req)
    .array()
    .map((error) => error.msg);
};

test("password validator accepts a strong, matching password", async () => {
  const errors = await runValidators(updatePasswordValidator, {
    currentPassword: "OldPass1",
    newPassword: "NewPass123",
    confirmPassword: "NewPass123",
  });
  assert.deepEqual(errors, []);
});

test("password validator rejects weak, reused and mismatched passwords", async () => {
  const weak = await runValidators(updatePasswordValidator, {
    currentPassword: "OldPass1",
    newPassword: "short",
    confirmPassword: "short",
  });
  assert.ok(weak.length > 0);

  const same = await runValidators(updatePasswordValidator, {
    currentPassword: "SamePass1",
    newPassword: "SamePass1",
    confirmPassword: "SamePass1",
  });
  assert.ok(same.some((message) => /different/.test(message)));

  const mismatch = await runValidators(updatePasswordValidator, {
    currentPassword: "OldPass1",
    newPassword: "NewPass123",
    confirmPassword: "Other1234",
  });
  assert.ok(mismatch.some((message) => /do not match/.test(message)));
});

test("username validator enforces length and characters", async () => {
  assert.deepEqual(await runValidators(updateProfileValidator, { username: "nasim_reja" }), []);
  assert.ok((await runValidators(updateProfileValidator, { username: "ab" })).length > 0);
  assert.ok((await runValidators(updateProfileValidator, { username: "bad name!" })).length > 0);
  assert.ok((await runValidators(updateProfileValidator, {})).length > 0);
});

// --- Upload pipeline through a real express app (no DB / Redis / ImageKit needed) ---
const startUploadApp = async () => {
  const app = express();
  app.post("/avatar", avatarUpload, verifyImageSignature, (req, res) =>
    res.json({ ok: true, mime: req.file.mimetype, ext: req.file.detectedExt }),
  );
  app.use(errorHandler);
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  return { server, url: `http://127.0.0.1:${server.address().port}/avatar` };
};

const send = (url, buffer, type, name = "me.png", field = "avatar") => {
  const form = new FormData();
  form.append(field, new Blob([buffer], { type }), name);
  return fetch(url, { method: "POST", body: form });
};

test("upload pipeline accepts a valid image", async () => {
  const { server, url } = await startUploadApp();
  try {
    const res = await send(url, PNG, "image/png");
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true, mime: "image/png", ext: "png" });
  } finally {
    server.close();
  }
});

test("upload pipeline rejects a spoofed file, a bad type, a missing file and an oversized file", async () => {
  const { server, url } = await startUploadApp();
  try {
    const spoofed = await send(url, Buffer.from("<html>not an image</html>"), "image/png", "x.png");
    assert.equal(spoofed.status, 400);
    assert.match((await spoofed.json()).message, /not a valid image/);

    const wrongType = await send(url, Buffer.from("%PDF-1.7"), "application/pdf", "x.pdf");
    assert.equal(wrongType.status, 400);
    assert.match((await wrongType.json()).message, /Only JPEG, PNG, WebP and GIF/);

    const wrongField = await send(url, PNG, "image/png", "me.png", "file");
    assert.equal(wrongField.status, 400);

    const big = await send(url, Buffer.concat([PNG, Buffer.alloc(4096)]), "image/png");
    assert.equal(big.status, 413);
    assert.match((await big.json()).message, /too large/);
  } finally {
    server.close();
  }
});
