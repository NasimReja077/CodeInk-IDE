import { config } from "../config/config.js";
import { connection as redis } from "../config/redis.config.js";
import ApiError from "../utils/ApiError.js";

const incrementScript =
  "local count = redis.call('INCR', KEYS[1]); " +
  "if count == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]); end; " +
  "return {count, redis.call('TTL', KEYS[1])}";

const clientIp = (req) => req.ip || req.socket?.remoteAddress || "unknown";

// keyFn lets a limiter count per user (after `protect`) instead of per IP.
const createLimiter =
  ({ name, windowSeconds, limit, keyFn = clientIp }) =>
  async (req, res, next) => {
    try {
      const key = `rate-limit:user:${name}:${keyFn(req)}`;
      const [count, ttl] = await redis.eval(incrementScript, 1, key, String(windowSeconds));
      res.setHeader("RateLimit-Limit", String(limit));
      res.setHeader("RateLimit-Remaining", String(Math.max(0, limit - Number(count))));
      res.setHeader("RateLimit-Reset", String(Math.max(0, Number(ttl))));
      if (Number(count) > limit) {
        res.setHeader("Retry-After", String(Math.max(1, Number(ttl))));
        return next(new ApiError(429, "Too many requests. Please try again later."));
      }
      return next();
    } catch (error) {
      console.error(`Rate limiter "${name}" failed:`, error.message);
      return next(new ApiError(503, "Request protection is temporarily unavailable."));
    }
  };

const minute = 60;
const byUser = (req) => String(req.user._id);

export const apiLimiter = createLimiter({
  name: "api",
  windowSeconds: 15 * minute,
  limit: config.rateLimit.api,
});

// Avatar uploads are expensive (network call to ImageKit): per user.
export const avatarLimiter = createLimiter({
  name: "avatar",
  windowSeconds: 60 * minute,
  limit: config.rateLimit.avatar,
  keyFn: byUser,
});

// Stops someone with a stolen session from brute-forcing the current password.
export const passwordLimiter = createLimiter({
  name: "password",
  windowSeconds: 15 * minute,
  limit: config.rateLimit.password,
  keyFn: byUser,
});
