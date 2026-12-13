import { env } from "../config/env.js";
import { getSandboxRecord } from "../config/redis.config.js";
import { getAgent } from "../services/agent.service.js";
import {
    streamAgentRun,
    describeAgentError,
} from "../services/stream.service.js";
import { AppError } from "../utils/AppError.js";

const activeRuns = new Set();

export async function invokeAgent(req, res) {
    const { message, sandboxId } = req.body;
    const sandbox = await getSandboxRecord(sandboxId);

    if (!sandbox) {
        throw new AppError(
            404,
            "sandbox_not_found",
            "This sandbox is not running. Open the project again to restart it."
        );
    }

    if (!sandbox.userId || sandbox.userId !== req.user.id) {
        throw new AppError(403, "forbidden", "You do not have access to this sandbox.");
    }

    const threadId = sandbox.projectId || sandboxId;
    if (activeRuns.has(threadId)) {
        throw new AppError(
            409,
            "run_in_progress",
            "The AI is still working on this project."
        );
    }

    const agent = await (req.app.locals.getAgent ?? getAgent)();
    activeRuns.add(threadId);

    res.writeHead(200, {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
    });

    const emit = (type, data = {}) => {
        if (!res.writableEnded && !res.destroyed) {
            res.write(`event: ${type}\ndata: ${JSON.stringify(data)}\n\n`);
        }
    };

    const controller = new AbortController();
    const heartbeat = setInterval(() => {
        if (!res.writableEnded) res.write(": ping\n\n");
    }, 15_000);

    res.on("close", () => {
        clearInterval(heartbeat);
        controller.abort();
    });

    try {
        emit("status", { message: "Working..." });
        await streamAgentRun(
            agent,
            {
                message,
                threadId,
                context: { sandboxId, agentToken: sandbox.agentToken },
                signal: controller.signal,
                recursionLimit: env.recursionLimit,
            },
            emit
        );
        emit("done");
    } catch (err) {
        if (!controller.signal.aborted) {
            console.error("Agent run failed:", err);
            emit("error", describeAgentError(err));
            emit("done");
        }
    } finally {
        activeRuns.delete(threadId);
        clearInterval(heartbeat);
        if (!res.writableEnded) res.end();
    }
}
