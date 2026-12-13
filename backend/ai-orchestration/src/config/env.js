const int = (value, fallback) => {
    const n = Number.parseInt(value ?? "", 10);
    return Number.isFinite(n) && n > 0 ? n : fallback;
};

const list = (value, fallback) =>
    (value?.trim() || fallback).split(",").map((s) => s.trim()).filter(Boolean);

// Read lazily so tests can change process.env before importing modules that use it.
export const env = {
    get port() { return int(process.env.PORT, 3000); },
    get nodeEnv() { return process.env.NODE_ENV || "development"; },
    get jwtSecret() { return process.env.JWT_SECRET; },

    get redisUrl() { return process.env.REDIS_URL; },
    get corsOrigins() { return list(process.env.CORS_ORIGINS, "http://localhost:5173"); },
    get jwtCookieName() { return process.env.JWT_COOKIE_NAME?.trim() || "accessToken"; },
    get sandboxAgentUrlTemplate() {
        return process.env.SANDBOX_AGENT_URL_TEMPLATE?.trim() || "http://sandbox-service-{id}:3000";
    },



    // "gemini:gemini-2.5-flash,openrouter:deepseek/deepseek-chat"
    // First entry is the primary model, the rest are fallbacks used on errors / rate limits.
    get modelChain() { return list(process.env.MODEL_CHAIN, "gemini:gemini-2.5-flash"); },
    get googleApiKey() { return process.env.GOOGLE_API_KEY?.trim(); },
    get grokApiKey() { return process.env.GROK_API_KEY?.trim(); },
    get openrouterApiKey() { return process.env.OPENROUTER_API_KEY?.trim(); },
    get nvidiaApiKey() { return process.env.NVIDIA_API_KEY?.trim(); },
    get opencodeApiKey() { return process.env.OPENCODE_API_KEY?.trim(); },
    get cloudflareApiToken() { return process.env.CLOUDFLARE_API_TOKEN?.trim(); },
    get cloudflareAccountId() { return process.env.CLOUDFLARE_ACCOUNT_ID?.trim(); },
    get maxOutputTokens() { return int(process.env.MAX_OUTPUT_TOKENS, 16000); },

    // Optional: persist agent memory in Mongo so it survives restarts and works with many replicas.
    get aiMongoUri() { return process.env.AI_MONGO_URI?.trim(); },

    get rateLimitPerMinute() { return int(process.env.AI_RATE_LIMIT_PER_MIN, 8); },
    get maxMessageChars() { return int(process.env.AI_MAX_MESSAGE_CHARS, 4000); },
    get recursionLimit() { return int(process.env.AI_RECURSION_LIMIT, 120); },
    get contextTriggerTokens() { return int(process.env.AI_CONTEXT_TRIGGER_TOKENS, 24000); },
};

export function assertEnv() {
    const missing = [];
    if (!env.jwtSecret) missing.push("JWT_SECRET");
    if (!env.redisUrl) missing.push("REDIS_URL");
    const keys = {
        gemini: [["GOOGLE_API_KEY", env.googleApiKey]],
        groq: [["GROK_API_KEY", env.grokApiKey]],
        openrouter: [["OPENROUTER_API_KEY", env.openrouterApiKey]],
        nvidia: [["NVIDIA_API_KEY", env.nvidiaApiKey]],
        opencode: [["OPENCODE_API_KEY", env.opencodeApiKey]],
        cloudflare: [
            ["CLOUDFLARE_API_TOKEN", env.cloudflareApiToken],
            ["CLOUDFLARE_ACCOUNT_ID", env.cloudflareAccountId],
        ],
    };
    for (const spec of env.modelChain) {
        const provider = spec.split(":")[0];
        if (!keys[provider]) {
            throw new Error(`Unknown provider "${provider}" in MODEL_CHAIN (use ${Object.keys(keys).join(", ")})`);
        }
        for (const [name, value] of keys[provider]) if (!value) missing.push(name);
    }
    if (missing.length) {
        throw new Error(`Missing required environment variables: ${[...new Set(missing)].join(", ")}`);
    }
}
