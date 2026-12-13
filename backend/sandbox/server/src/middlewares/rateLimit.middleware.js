import { rateLimit, ipKeyGenerator } from "express-rate-limit";

export const startSandboxLimiter = rateLimit({
    windowMs: 60_000,
    limit: 6,
    keyGenerator: (req) => req.user?.id ?? ipKeyGenerator(req.ip),
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: (req, res) =>
        res.status(429).json({
            error: {
                code: "rate_limited",
                message: "Too many sandbox starts. Wait a minute.",
            },
        }),
});
