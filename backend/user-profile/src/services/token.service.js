import jwt from "jsonwebtoken";
import { config } from "../config/config.js";
import { connection as redis } from "../config/redis.config.js";
import ApiError from "../utils/ApiError.js";

// Same Redis key the auth service writes on logout.
const accessBlacklistKey = (jti) => `auth:access-revoked:${jti}`;

export const verifyAccessToken = (token) => {
  const decoded = jwt.verify(token, config.jwtSecret, { algorithms: ["HS256"] });
  if (decoded.type !== "access") throw new ApiError(401, "Invalid access token");
  return decoded;
};

export const isAccessTokenRevoked = async (jti) =>
  jti ? Boolean(await redis.exists(accessBlacklistKey(jti))) : true;
