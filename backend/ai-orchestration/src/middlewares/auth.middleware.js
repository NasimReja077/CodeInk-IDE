import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

export function authenticate(req, res, next) {
    const token =
        req.cookies?.[env.jwtCookieName] ??
        req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];

    if (!token) {
        return next(new AppError(401, "unauthenticated", "Please sign in."));
    }

    try {
        const payload = jwt.verify(token, env.jwtSecret);
        if (!payload?.id) throw new Error("no id in token");
        req.user = { id: String(payload.id) };
        next();
    } catch {
        next(new AppError(401, "invalid_token", "Your session expired. Please sign in again."));
    }
}
