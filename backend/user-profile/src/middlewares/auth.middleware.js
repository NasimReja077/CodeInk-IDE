import * as userDao from "../dao/user.dao.js";
import { isAccessTokenRevoked, verifyAccessToken } from "../services/token.service.js";
import ApiError from "../utils/ApiError.js";

const extractToken = (req) => {
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) return header.split(" ")[1];
  return req.cookies?.accessToken || req.cookies?.token || null;
};

// Applies the same checks as the auth service: signature, token type,
// logout blacklist, and tokenVersion (bumped on password change/reset).
const protect = async (req, res, next) => {
  try {
    const token = extractToken(req);
    if (!token) {
      throw new ApiError(401, "Unauthorized - Please log in to access this resource");
    }

    const decoded = verifyAccessToken(token);
    if (await isAccessTokenRevoked(decoded.jti)) {
      throw new ApiError(401, "Token is no longer valid. Please log in again.");
    }

    const user = await userDao.findForAuth(decoded.id);
    if (!user) {
      throw new ApiError(401, "The user belonging to this token no longer exists");
    }
    if (Number(user.tokenVersion || 0) !== Number(decoded.tokenVersion || 0)) {
      throw new ApiError(401, "Your session is no longer valid. Please log in again.");
    }

    req.user = user;
    req.auth = decoded;
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return next(new ApiError(401, "Your session has expired. Please log in again"));
    }
    if (error.name === "JsonWebTokenError") {
      return next(new ApiError(401, "Invalid authentication token. Please log in again"));
    }
    return next(error);
  }
};

export default protect;
