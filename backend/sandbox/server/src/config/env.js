const int = (value, fallback) => {
    const n = Number.parseInt(value ?? "", 10);
    return Number.isFinite(n) && n > 0 ? n : fallback;
};

const list = (value, fallback) =>
    (value ?? fallback).split(",").map((s) => s.trim()).filter(Boolean);

export const env = {
    get port() { return int(process.env.PORT, 3000); },
    get nodeEnv() { return process.env.NODE_ENV || "development"; },
    get mongoUri() { return process.env.MONGO_URI?.trim(); },
    get redisUrl() { return process.env.REDIS_URL?.trim(); },
    get jwtSecret() { return process.env.JWT_SECRET; },
    get corsOrigins() { return list(process.env.CORS_ORIGINS, "http://localhost:5173"); },
    get maxProjectsPerUser() { return int(process.env.MAX_PROJECTS_PER_USER, 10); },
    get maxSandboxesPerUser() { return int(process.env.MAX_SANDBOXES_PER_USER, 3); },
    get sandboxTtlSeconds() { return int(process.env.SANDBOX_TTL_SECONDS, 3600); },
    get previewUrlTemplate() {
        return process.env.PREVIEW_URL_TEMPLATE?.trim() || "http://{id}.preview.localhost";
    },
    get agentUrlTemplate() {
        return process.env.AGENT_URL_TEMPLATE?.trim() || "http://sandbox-service-{id}:3000";
    },
};
