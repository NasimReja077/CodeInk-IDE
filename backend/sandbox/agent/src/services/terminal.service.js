import fs from "node:fs";
import { ROOT, LIMITS } from "../config/config.js";
import { socketAuth } from "../middlewares/auth.middleware.js";

let ptyModule;
// Loaded on first use so the HTTP API still works (and can be tested) without the native module.
async function loadPty() {
    ptyModule ??= (await import("node-pty")).default;
    return ptyModule;
}

const clamp = (n, min, max, fallback) => (Number.isFinite(n) ? Math.min(Math.max(Math.trunc(n), min), max) : fallback);

/**
 * One shell per browser tab (socket). The old version shared a single shell between every
 * connected client and broadcast its output to all of them.
 *
 * Events:  client -> "terminal-input" (string), "terminal-resize" ({ cols, rows })
 *          server -> "terminal-output" (string), "terminal-exit" ({ exitCode })
 */
export function attachTerminal(io) {
    io.use(socketAuth);

    let open = 0;

    io.on("connection", async (socket) => {
        if (open >= LIMITS.maxTerminals) {
            socket.emit("terminal-output", "\r\nToo many terminals are open for this sandbox.\r\n");
            return socket.disconnect(true);
        }
        open += 1;

        let shell;
        try {
            const pty = await loadPty();
            const shellPath = process.env.SHELL || (fs.existsSync("/bin/bash") ? "/bin/bash" : "/bin/sh");
            // The agent token must not leak into the user's shell environment.
            const { AGENT_TOKEN: _token, ...safeEnv } = process.env;
            shell = pty.spawn(shellPath, [], {
                name: "xterm-256color",
                cols: 80,
                rows: 30,
                cwd: ROOT,
                env: { ...safeEnv, TERM: "xterm-256color" },
            });
        } catch (err) {
            console.error("Failed to start terminal:", err.message);
            socket.emit("terminal-output", "\r\nCould not start a terminal in this sandbox.\r\n");
            open -= 1;
            return socket.disconnect(true);
        }

        shell.onData((data) => socket.emit("terminal-output", data));
        shell.onExit(({ exitCode }) => socket.emit("terminal-exit", { exitCode }));

        socket.on("terminal-input", (data) => {
            if (typeof data === "string" && data.length <= 16 * 1024) shell.write(data);
        });

        socket.on("terminal-resize", (size) => {
            const cols = clamp(size?.cols, 20, 400, 80);
            const rows = clamp(size?.rows, 5, 200, 30);
            try {
                shell.resize(cols, rows);
            } catch {
                // shell already exited
            }
        });

        socket.on("disconnect", () => {
            open -= 1;
            try {
                shell.kill();
            } catch {
                // already gone
            }
        });
    });
}
