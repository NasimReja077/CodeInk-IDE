import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { env } from "../config/env.js";

export const OPENAI_COMPATIBLE = {
    groq: {
        apiKey: () => env.grokApiKey,
        baseURL: () => "https://api.groq.com/openai/v1",
    },
    nvidia: {
        apiKey: () => env.nvidiaApiKey,
        baseURL: () => "https://integrate.api.nvidia.com/v1",
    },
    openrouter: {
        apiKey: () => env.openrouterApiKey,
        baseURL: () => "https://openrouter.ai/api/v1",
    },
    opencode: {
        apiKey: () => env.opencodeApiKey,
        baseURL: () => "https://opencode.ai/inference/openai/v1",
    },
    cloudflare: {
        apiKey: () => env.cloudflareApiToken,
        baseURL: () =>
            `https://api.cloudflare.com/client/v4/accounts/${env.cloudflareAccountId}/ai/v1`,
    },
};

export function parseModelSpec(spec) {
    const [provider, ...rest] = spec.split(":");
    const name = rest.join(":");
    if (!provider || !name) throw new Error(`Bad MODEL_CHAIN entry: "${spec}"`);
    return { provider, name };
}

export async function buildModel(spec) {
    const { provider, name } = parseModelSpec(spec);

    if (provider === "gemini") {
        return new ChatGoogleGenerativeAI({
            model: name,
            apiKey: env.googleApiKey,
            temperature: 0.3,
            maxRetries: 0,
            maxOutputTokens: env.maxOutputTokens,
        });
    }

    const config = OPENAI_COMPATIBLE[provider];
    if (!config) throw new Error(`Unknown provider "${provider}" in MODEL_CHAIN`);

    const { ChatOpenAI } = await import("@langchain/openai");
    return new ChatOpenAI({
        model: name,
        apiKey: config.apiKey(),
        temperature: 0.3,
        maxRetries: 0,
        timeout: 45_000,  // add this
        maxTokens: env.maxOutputTokens,
        configuration: { baseURL: config.baseURL() },
    });
}

export async function buildModelChain() {
    const [primary, ...fallbacks] = await Promise.all(env.modelChain.map(buildModel));
    return { primary, fallbacks };
}

export function isTransientError(err) {
    const status = err?.status ?? err?.response?.status ?? err?.code;
    if ([408, 429, 500, 502, 503, 504].includes(Number(status))) return true;

    const detail = `${err?.message ?? ""} ${err?.code ?? ""}`;
    return /rate.?limit|quota|overload|unavailable|timeout|timed out|ECONNRESET|ETIMEDOUT|fetch failed|resource.?exhausted/i.test(detail);
}
