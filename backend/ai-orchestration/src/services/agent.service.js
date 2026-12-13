import {
    createAgent,
    todoListMiddleware,
    contextEditingMiddleware,
    ClearToolUsesEdit,
    modelFallbackMiddleware,
    modelRetryMiddleware,
} from "langchain";
import { MemorySaver } from "@langchain/langgraph";
import { env } from "../config/env.js";
import { SYSTEM_PROMPT } from "../config/prompt.js";
import { buildModelChain, isTransientError } from "../models/model.js";
import { sandboxTools } from "./sandbox-tools.service.js";

async function buildCheckpointer() {
    if (!env.aiMongoUri) {
        console.warn("AI_MONGO_URI not set: agent memory is kept in RAM and is lost on restart.");
        return new MemorySaver();
    }

    const [{ MongoClient }, { MongoDBSaver }] = await Promise.all([
        import("mongodb"),
        import("@langchain/langgraph-checkpoint-mongodb"),
    ]);
    const client = new MongoClient(env.aiMongoUri);
    await client.connect();
    return new MongoDBSaver({ client, dbName: "ai_agent", ttl: 60 * 60 * 24 * 14 });
}

export async function buildAgent({
    model,
    fallbacks = [],
    checkpointer,
    contextTriggerTokens = env.contextTriggerTokens,
} = {}) {
    let primary = model;
    let fallbackModels = fallbacks;
    if (!primary) ({ primary, fallbacks: fallbackModels } = await buildModelChain());

    return createAgent({
        model: primary,
        tools: sandboxTools,
        systemPrompt: SYSTEM_PROMPT,
        checkpointer: checkpointer ?? (await buildCheckpointer()),
        middleware: [
            todoListMiddleware(),
            contextEditingMiddleware({
                edits: [
                    new ClearToolUsesEdit({
                        trigger: { tokens: contextTriggerTokens },
                        keep: { messages: 6 },
                        clearToolInputs: true,
                        excludeTools: ["write_todos"],
                        placeholder: "[older tool output removed to save context, re-read the file if you need it]",
                    }),
                ],
            }),
            ...(fallbackModels.length ? [modelFallbackMiddleware(...fallbackModels)] : []),
            modelRetryMiddleware({
                maxRetries: 2,
                initialDelayMs: 1500,
                backoffFactor: 2,
                jitter: true,
                retryOn: isTransientError,
                onFailure: "error",
            }),
        ],
    });
}

let agentPromise;

export function getAgent() {
    if (!agentPromise) {
        agentPromise = buildAgent().catch((err) => {
            agentPromise = undefined;
            throw err;
        });
    }
    return agentPromise;
}
