import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Terminal as XTerm } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import { WebLinksAddon } from "@xterm/addon-web-links";
import { io } from "socket.io-client";
import { filesApi } from "../../files/api/files.api";

export function useTerminal(sandboxId) {
  const agentToken = useSelector((s) => s.sandbox.agentToken);
  const ref = useRef(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!ref.current || !sandboxId) return;

    const term = new XTerm({
      theme: {
        background: "#0D0C0B",
        foreground: "#F7F4EE",
        cursor: "#FA520F",
      },
      fontFamily: '"JetBrains Mono", monospace',
      fontSize: 13,
      cursorBlink: true,
    });
    const fit = new FitAddon();
    term.loadAddon(fit);
    term.loadAddon(new WebLinksAddon());
    term.open(ref.current);
    fit.fit();

    const socket = io(window.location.origin, {
      path: filesApi.terminalPath(sandboxId),
      auth: agentToken ? { token: agentToken } : undefined,
      transports: ["websocket", "polling"],
    });

    socket.on("connect", () => {
      setConnected(true);
      socket.emit("terminal-resize", { cols: term.cols, rows: term.rows });
    });
    socket.on("disconnect", () => setConnected(false));
    socket.on("connect_error", (err) =>
      term.writeln(`Connection error: ${err.message}`)
    );
    socket.on("terminal-output", (data) => term.write(data));

    const disposable = term.onData((data) =>
      socket.emit("terminal-input", data)
    );

    const observer = new ResizeObserver(() => {
      try {
        fit.fit();
        socket.emit("terminal-resize", { cols: term.cols, rows: term.rows });
      } catch {
        // ignore
      }
    });
    observer.observe(ref.current);

    return () => {
      observer.disconnect();
      disposable.dispose();
      socket.disconnect();
      term.dispose();
    };
  }, [sandboxId, agentToken]);

  return { ref, connected };
}
