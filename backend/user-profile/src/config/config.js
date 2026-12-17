import "dotenv/config";

const str = (name, fallback = "") => (process.env[name] ?? fallback).trim();

const positiveNumber = (name, fallback) => {
  const raw = process.env[name];
  if (raw === undefined || raw === "") return fallback;
  const value = Number(raw);
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${name} must be a positive number`);
  }
  return value;
};

const env = str("NODE_ENV", "development");

export const config = {
  env,
  isProduction: env === "production",
  port: positiveNumber("PORT", 3000),

  // Same database and JWT secret as the auth service (one login works everywhere).
  mongoUri: str("AUTH_MONGO_URI") || str("MONGODB_URI"),
  jwtSecret: str("JWT_SECRET"),
  redisUrl: str("REDIS_URL", "redis://127.0.0.1:6379"),
  frontendUrl: str("FRONTEND_URL", "http://localhost:5173").replace(/\/+$/, ""),

  imagekit: {
    privateKey: str("IMAGEKIT_PRIVATE_KEY"),
    folder: str("IMAGEKIT_FOLDER", "codeink/avatars"),
  },

  avatar: {
    maxBytes: positiveNumber("AVATAR_MAX_BYTES", 5 * 1024 * 1024),
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"],
    // Shown when a user has no avatar. Leave empty to let the frontend show initials.
    defaultUrl: str("DEFAULT_AVATAR_URL"),
  },

  rateLimit: {
    api: positiveNumber("RATE_LIMIT_MAX", 100),
    avatar: positiveNumber("AVATAR_RATE_LIMIT_MAX", 10),
    password: positiveNumber("PASSWORD_RATE_LIMIT_MAX", 5),
  },
};

export const validateConfig = () => {
  const missing = [
    ["AUTH_MONGO_URI", config.mongoUri],
    ["JWT_SECRET", config.jwtSecret],
    ["IMAGEKIT_PRIVATE_KEY", config.imagekit.privateKey],
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (config.isProduction && !process.env.REDIS_URL) missing.push("REDIS_URL");

  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  }
};
