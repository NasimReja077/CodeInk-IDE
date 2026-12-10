const seconds = (value, fallback) => {
  if (!value) return fallback;
  const match = /^(\d+)(s|m|h|d)?$/i.exec(value.trim());
  if (!match) throw new Error(`Invalid duration value: ${value}`);
  const amount = Number(match[1]);
  const multiplier = { s: 1, m: 60, h: 3600, d: 86400 }[(match[2] || "s").toLowerCase()];
  const result = amount * multiplier;
  if (!Number.isSafeInteger(result) || result <= 0) {
    throw new Error(`Invalid duration value: ${value}`);
  }
  return result;
};

export const authConfig = {
  frontendUrl: (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/+$/, ""),
  accessTokenTtlSeconds: seconds(
    process.env.JWT_ACCESS_EXPIRE || process.env.ACCESS_TOKEN_TTL_SECONDS,
    900,
  ),
  accessCookieTtlSeconds: seconds(
    process.env.JWT_COOKIE_EXPIRE,
    seconds(process.env.JWT_ACCESS_EXPIRE || process.env.ACCESS_TOKEN_TTL_SECONDS, 900),
  ),
  refreshTokenTtlSeconds: seconds(
    process.env.JWT_REFRESH_EXPIRE || process.env.REFRESH_TOKEN_TTL_SECONDS,
    7 * 24 * 60 * 60,
  ),
  otpTtlSeconds: seconds(process.env.OTP_EXPIRY_SECONDS, 300),
  otpResendCooldownSeconds: seconds(process.env.OTP_RESEND_COOLDOWN_SECONDS, 60),
  otpMaxAttempts: seconds(process.env.OTP_MAX_ATTEMPTS, 5),
  resetTokenTtlSeconds: seconds(process.env.PASSWORD_RESET_EXPIRY_SECONDS, 30 * 60),
  resetCooldownSeconds: seconds(process.env.PASSWORD_RESET_COOLDOWN_SECONDS, 60),
  googleCallbackUrl:
    process.env.GOOGLE_CALLBACK_URL || "http://localhost:3000/api/auth/google/callback",
};