import assert from "node:assert/strict";
import test from "node:test";
import { renderEmail } from "../src/templates/emailTemplates.js";

test("renders CodeInk AI verification email with escaped user data", () => {
  const email = renderEmail("otp", {
    username: "<script>alert(1)</script>",
    otp: "123456",
    expiresInMinutes: 5,
  });

  assert.match(email.subject, /CodeInk AI/);
  assert.match(email.html, /&lt;script&gt;/);
  assert.doesNotMatch(email.html, /<script>/);
  assert.match(email.html, /browser-based cloud AI IDE/);
});

test("rejects unsupported email template types", () => {
  assert.throws(() => renderEmail("not-a-template"), /Unknown email template/);
});
