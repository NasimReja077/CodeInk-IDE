import { rateLimit, ipKeyGenerator } from "express-rate-limit";
import { env } from "../config/env.js";

export const aiRateLimit = rateLimit({
    windowMs: 60_000,
    limit: () => env.rateLimitPerMinute,
    keyGenerator: (req) => req.user?.id ?? ipKeyGenerator(req.ip),
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: (req, res) =>
        res.status(429).json({
            error: {
                code: "rate_limited",
                message: "Too many AI requests. Slow down a little.",
            },
        }),
});
