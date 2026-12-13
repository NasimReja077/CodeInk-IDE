const text = (content) => {
    if (typeof content === "string") return content;
    if (Array.isArray(content)) {
        return content
            .filter((item) => item?.type === "text" && typeof item.text === "string")
            .map((item) => item.text)
            .join("");
    }
    return "";
};

const messageType = (message) => message?.type ?? message?._getType?.();

export function summarizeToolInput(args = {}) {
    const output = {};
    for (const key of ["file", "files", "from", "to", "query", "packages"]) {
        if (args[key] !== undefined) output[key] = args[key];
    }
    return output;
}

export async function streamAgentRun(agent, { message, threadId, context, signal, recursionLimit }, emit) {
    const stream = await agent.stream(
        { messages: [{ role: "user", content: message }] },
        {
            configurable: { thread_id: threadId },
            context,
            streamMode: ["updates", "messages"],
            recursionLimit,
            signal,
        }
    );

    for await (const [mode, data] of stream) {
        if (mode === "messages") {
            const [chunk, meta] = data;
            if (meta?.langgraph_node !== "model_request") continue;
            const content = text(chunk?.content);
            if (content) emit("token", { text: content });
            continue;
        }

        for (const [node, update] of Object.entries(data ?? {})) {
            if (!update || typeof update !== "object") continue;

            if (node === "model_request") {
                for (const message of update.messages ?? []) {
                    for (const call of message.tool_calls ?? []) {
                        emit("tool_start", {
                            id: call.id,
                            name: call.name,
                            input: summarizeToolInput(call.args),
                        });
                    }
                }
            }

            if (node === "tools") {
                for (const message of update.messages ?? []) {
                    if (messageType(message) !== "tool") continue;
                    const output =
                        typeof message.content === "string"
                            ? message.content
                            : JSON.stringify(message.content);
                    emit("tool_end", {
                        id: message.tool_call_id,
                        name: message.name,
                        ok: message.status !== "error" && !output.startsWith("ERROR"),
                        summary: output.slice(0, 160),
                    });
                }
                if (Array.isArray(update.todos)) emit("todos", { todos: update.todos });
            }
        }
    }
}

export function describeAgentError(err) {
    if (err?.name === "GraphRecursionError") {
        return {
            code: "step_limit",
            message: "The agent used all its steps for this request. Press Continue to keep going.",
            canContinue: true,
        };
    }

    const status = Number(err?.status ?? err?.response?.status);
    if (status === 429 || /rate.?limit|quota|resource.?exhausted/i.test(err?.message ?? "")) {
        return {
            code: "rate_limited",
            message: "The AI model is rate limited right now. Wait a minute, then press Continue.",
            canContinue: true,
        };
    }

    if ([500, 502, 503, 504].includes(status) || /timeout|unavailable|overload|fetch failed/i.test(err?.message ?? "")) {
        return {
            code: "model_unavailable",
            message: "The AI model is temporarily unavailable. Press Continue to try again.",
            canContinue: true,
        };
    }

    return {
        code: "internal",
        message: "Something went wrong while running the agent.",
        canContinue: false,
    };
}
