import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Terminal as XTerm } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import { WebLinksAddon } from "@xterm/addon-web-links";
import { io } from "socket.io-client";
import {
  CheckCircle2,
  Columns2,
  Loader2,
  Package,
  Play,
  Plus,
  RefreshCw,
  ScrollText,
  Terminal as TerminalIcon,
  X,
  XCircle,
} from "lucide-react";
import { setBottomTab, toggleLogsSplit } from "@/app/ui.slice";
import { filesApi } from "../../files/api/files.api";
import {
  useCheckProject,
  useDevLogs,
  useInstallPackages,
} from "../../files/hooks/useFiles";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { Button } from "@/components/ui/button";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { getApiErrorMessage } from "@/lib/api-error";

function XTermSession({ sandboxId, agentToken, isActive }) {
  const containerRef = useRef(null);
  const termRef = useRef(null);
  const fitRef = useRef(null);
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!containerRef.current || !sandboxId) return;

    const term = new XTerm({
      theme: {
        background: "#0D0C0B",
        foreground: "#F7F4EE",
        cursor: "#FA520F",
        cursorAccent: "#0D0C0B",
        selectionBackground: "rgba(250, 82, 15, 0.25)",
        black: "#1E1C1A",
        red: "#F04438",
        green: "#34B87A",
        yellow: "#FFB83E",
        blue: "#60A5FA",
        magenta: "#C084FC",
        cyan: "#FFD06A",
        white: "#F7F4EE",
        brightBlack: "#5E5850",
        brightRed: "#FDA29B",
        brightGreen: "#6EE7B7",
        brightYellow: "#FFD06A",
        brightBlue: "#93C5FD",
        brightMagenta: "#D8B4FE",
        brightCyan: "#FFF8E0",
        brightWhite: "#FFFFFF",
      },
      fontFamily: '"JetBrains Mono", ui-monospace, monospace',
      fontSize: 13,
      lineHeight: 1.45,
      cursorBlink: true,
      cursorStyle: "bar",
      scrollback: 5000,
    });

    const fit = new FitAddon();
    term.loadAddon(fit);
    term.loadAddon(new WebLinksAddon());
    term.open(containerRef.current);
    fit.fit();

    termRef.current = term;
    fitRef.current = fit;

    term.writeln("\x1b[38;2;255;184;62mCodeInk Sandbox Terminal\x1b[0m");
    term.writeln("\x1b[38;2;142;135;126mConnecting to Kubernetes pod PTY...\x1b[0m");

    const socket = io(window.location.origin, {
      path: filesApi.terminalPath(sandboxId),
      auth: agentToken ? { token: agentToken } : undefined,
      transports: ["websocket", "polling"],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });
    socketRef.current = socket;

    const emitResize = () => {
      try {
        fit.fit();
        socket.emit("terminal-resize", { cols: term.cols, rows: term.rows });
      } catch {
        // ignore resize before layout
      }
    };

    socket.on("connect", () => {
      setConnected(true);
      term.writeln("\x1b[38;2;52;184;122m✓ Connected to sandbox shell\x1b[0m\r\n");
      emitResize();
    });

    socket.on("disconnect", () => {
      setConnected(false);
      term.writeln("\r\n\x1b[38;2;255;184;62m⚠ Disconnected from pod\x1b[0m");
    });

    socket.on("connect_error", (err) => {
      setConnected(false);
      term.writeln(
        `\r\n\x1b[38;2;240;68;56m✗ Connection error: ${err.message}\x1b[0m`
      );
    });

    socket.on("terminal-output", (data) => term.write(data));
    socket.on("terminal-exit", ({ exitCode }) => {
      term.writeln(
        `\r\n\x1b[38;2;142;135;126m[process exited with code ${exitCode}]\x1b[0m`
      );
    });

    const disposable = term.onData((data) => socket.emit("terminal-input", data));

    const observer = new ResizeObserver(() => {
      emitResize();
    });
    observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
      disposable.dispose();
      socket.disconnect();
      term.dispose();
      termRef.current = null;
      fitRef.current = null;
      socketRef.current = null;
    };
  }, [sandboxId, agentToken]);

  useEffect(() => {
    if (isActive && fitRef.current && termRef.current) {
      try {
        fitRef.current.fit();
        socketRef.current?.emit("terminal-resize", {
          cols: termRef.current.cols,
          rows: termRef.current.rows,
        });
      } catch {
        // ignore
      }
    }
  }, [isActive]);

  return (
    <div
      className={`${isActive ? "flex" : "hidden"} relative h-full w-full flex-col bg-[#0D0C0B]`}
    >
      <div
        className="pointer-events-none absolute top-2 right-3 z-10 flex items-center gap-1.5 rounded-full border border-[#332F2B] bg-[#171614]/90 px-2 py-0.5 font-mono text-[10px]"
      >
        <span
          className={`size-1.5 rounded-full ${
            connected ? "bg-[#34B87A]" : "bg-[#F04438]"
          }`}
        />
        <span className={connected ? "text-[#6EE7B7]" : "text-[#FDA29B]"}>
          {connected ? "PTY Connected" : "Offline"}
        </span>
      </div>
      <div ref={containerRef} className="min-h-0 flex-1 overflow-hidden" />
    </div>
  );
}

function DevLogsPane({ sandboxId }) {
  const [filter, setFilter] = useState("");
  const { data, isFetching, refetch, isError, error } = useDevLogs(sandboxId, {
    enabled: Boolean(sandboxId),
  });

  const lines = useMemo(() => {
    const raw = data?.logs || "";
    const all = raw.split("\n").filter(Boolean);
    if (!filter.trim()) return all;
    const needle = filter.toLowerCase();
    return all.filter((line) => line.toLowerCase().includes(needle));
  }, [data, filter]);

  return (
    <div className="flex h-full flex-col bg-[#0D0C0B]">
      <div className="flex h-8 shrink-0 items-center justify-between gap-2 border-b border-[#332F2B] bg-[#171614] px-2.5">
        <div className="flex items-center gap-1.5">
          <ScrollText className="size-3.5 text-[#8E877E]" />
          <span className="text-[11px] font-semibold tracking-wider text-[#C4BEB5] uppercase">
            Dev Logs
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter logs…"
            className="h-6 w-28 rounded border border-[#332F2B] bg-[#0D0C0B] px-2 font-mono text-[11px] text-[#F7F4EE] placeholder-[#5E5850] focus:border-[#FA520F] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => refetch()}
            title="Refresh logs"
            className="flex size-6 items-center justify-center rounded text-[#8E877E] hover:bg-[#262320] hover:text-[#F7F4EE]"
          >
            <RefreshCw
              className={`size-3 ${isFetching ? "animate-spin text-[#FFB83E]" : ""}`}
            />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2.5 font-mono text-xs leading-5 text-[#C4BEB5]">
        {!sandboxId ? (
          <p className="text-[#8E877E]">Start sandbox pod to stream dev logs.</p>
        ) : isError ? (
          <Alert
            variant="destructive"
            className="border-[#F04438]/35 bg-[#2D1514] text-[#FDA29B]"
          >
            <AlertTitle>Could not load dev server logs</AlertTitle>
            <AlertDescription>{getApiErrorMessage(error)}</AlertDescription>
          </Alert>
        ) : data && !data.configured ? (
          <p className="text-[#8E877E]">
            Dev server log file not initialized yet.
          </p>
        ) : lines.length === 0 ? (
          <p className="text-[#8E877E]">No matching log lines.</p>
        ) : (
          lines.map((line, i) => (
            <div key={i} className="whitespace-pre-wrap break-all">
              {line}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function Terminal({ lastCheckResult, onCheckResult }) {
  const dispatch = useDispatch();
  const sandboxId = useSelector((s) => s.sandbox.id);
  const agentToken = useSelector((s) => s.sandbox.agentToken);
  const bottomTab = useSelector((s) => s.ui.bottomTab);
  const logsSplit = useSelector((s) => s.ui.logsSplit);

  const [sessions, setSessions] = useState([{ id: 1, label: "bash #1" }]);
  const [activeSession, setActiveSession] = useState(1);
  const nextIdRef = useRef(2);

  // Package installer state
  const [pkgInput, setPkgInput] = useState("");
  const [pkgHistory, setPkgHistory] = useState([]);
  const installPackages = useInstallPackages();
  const checkProject = useCheckProject();

  const addSession = () => {
    const id = nextIdRef.current++;
    setSessions((prev) => [...prev, { id, label: `bash #${id}` }]);
    setActiveSession(id);
    dispatch(setBottomTab("terminal"));
  };

  const closeSession = (id) => {
    setSessions((prev) => {
      if (prev.length === 1) return prev;
      const filtered = prev.filter((s) => s.id !== id);
      if (activeSession === id) {
        setActiveSession(filtered[0].id);
      }
      return filtered;
    });
  };

  const handleInstall = (e) => {
    e.preventDefault();
    const list = pkgInput
      .split(/[\s,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!list.length) return;
    installPackages.mutate(list, {
      onSuccess: (res) => {
        setPkgHistory((prev) => [
          {
            packages: list,
            message: res.message,
            output: res.output,
            ok: true,
            at: new Date().toLocaleTimeString(),
          },
          ...prev,
        ]);
        setPkgInput("");
      },
      onError: (err) => {
        const detail = getApiErrorMessage(err, "Package installation failed");
        const npmPrefix = "npm install failed:";
        const npmFailed = detail.toLowerCase().startsWith(npmPrefix);
        setPkgHistory((prev) => [
          {
            packages: list,
            message: npmFailed ? "npm install failed" : "Package install failed",
            output: npmFailed ? detail.slice(npmPrefix.length).trim() : detail,
            status: err?.response?.status,
            ok: false,
            at: new Date().toLocaleTimeString(),
          },
          ...prev,
        ]);
      },
    });
  };

  const runCheck = (script) => {
    checkProject.mutate(script, {
      onSuccess: (res) => onCheckResult?.({ script, ...res }),
      onError: (err) =>
        onCheckResult?.({
          script,
          ok: false,
          output: getApiErrorMessage(err, "Project check failed"),
        }),
    });
  };

  return (
    <div className="flex h-full flex-col overflow-hidden border-t border-[#332F2B] bg-[#0D0C0B]">
      {/* Main Bottom Drawer Tabs Bar */}
      <div className="flex h-8 shrink-0 items-center justify-between border-b border-[#332F2B] bg-[#171614] px-2">
        <div className="flex h-full items-center gap-1 overflow-x-auto">
          {[
            { id: "terminal", label: "Terminal", icon: TerminalIcon },
            { id: "logs", label: "Dev Logs", icon: ScrollText },
            { id: "checks", label: "Checks", icon: CheckCircle2 },
            { id: "packages", label: "Packages", icon: Package },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = bottomTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => dispatch(setBottomTab(tab.id))}
                className={`flex h-full shrink-0 items-center gap-1.5 border-b-2 px-2.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-[#FA520F] text-[#F7F4EE]"
                    : "border-transparent text-[#8E877E] hover:text-[#F7F4EE]"
                }`}
              >
                <Icon className="size-3.5 text-[#FFB83E]" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Terminal Session Controls */}
        {bottomTab === "terminal" && (
          <div className="flex items-center gap-1">
            {sessions.map((sess) => {
              const active = sess.id === activeSession;
              return (
                <div
                  key={sess.id}
                  className={`flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] ${
                    active
                      ? "bg-[#262320] text-[#F7F4EE]"
                      : "text-[#8E877E] hover:bg-[#1E1C1A]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveSession(sess.id)}
                  >
                    {sess.label}
                  </button>
                  {sessions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => closeSession(sess.id)}
                      className="text-[#8E877E] hover:text-[#F04438]"
                    >
                      <X className="size-3" />
                    </button>
                  )}
                </div>
              );
            })}
            <button
              type="button"
              onClick={addSession}
              title="New terminal tab"
              className="flex size-6 items-center justify-center rounded text-[#C4BEB5] hover:bg-[#262320] hover:text-[#F7F4EE]"
            >
              <Plus className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => dispatch(toggleLogsSplit())}
              title={logsSplit ? "Hide split Dev Logs" : "Show split Dev Logs"}
              className={`flex size-6 items-center justify-center rounded transition-colors ${
                logsSplit
                  ? "bg-[#262320] text-[#FFB83E]"
                  : "text-[#8E877E] hover:bg-[#262320] hover:text-[#F7F4EE]"
              }`}
            >
              <Columns2 className="size-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Bottom Content */}
      <div className="min-h-0 flex-1 overflow-hidden">
        {bottomTab === "terminal" &&
          (logsSplit ? (
            <ResizablePanelGroup orientation="horizontal">
              <ResizablePanel defaultSize="60%" minSize="30%">
                <div className="relative h-full w-full">
                  {!sandboxId ? (
                    <div className="flex h-full items-center justify-center text-xs text-[#8E877E]">
                      Start sandbox pod to open an interactive shell.
                    </div>
                  ) : (
                    sessions.map((sess) => (
                      <XTermSession
                        key={sess.id}
                        sandboxId={sandboxId}
                        agentToken={agentToken}
                        isActive={sess.id === activeSession}
                      />
                    ))
                  )}
                </div>
              </ResizablePanel>
              <ResizableHandle withHandle />
              <ResizablePanel defaultSize="40%" minSize="20%">
                <DevLogsPane sandboxId={sandboxId} />
              </ResizablePanel>
            </ResizablePanelGroup>
          ) : (
            <div className="relative h-full w-full">
              {!sandboxId ? (
                <div className="flex h-full items-center justify-center text-xs text-[#8E877E]">
                  Start sandbox pod to open an interactive shell.
                </div>
              ) : (
                sessions.map((sess) => (
                  <XTermSession
                    key={sess.id}
                    sandboxId={sandboxId}
                    agentToken={agentToken}
                    isActive={sess.id === activeSession}
                  />
                ))
              )}
            </div>
          ))}

        {bottomTab === "logs" && <DevLogsPane sandboxId={sandboxId} />}

        {bottomTab === "checks" && (
          <div className="flex h-full flex-col gap-3 overflow-y-auto p-3">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                disabled={!sandboxId || checkProject.isPending}
                onClick={() => runCheck("build")}
                className="h-7 bg-[#C93B04] text-xs text-white hover:bg-[#FA520F]"
              >
                {checkProject.isPending ? (
                  <Loader2 className="size-3 animate-spin" />
                ) : (
                  <Play className="size-3" />
                )}
                <span>Run Build Check</span>
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={!sandboxId || checkProject.isPending}
                onClick={() => runCheck("lint")}
                className="h-7 border-[#47423C] bg-[#262320] text-xs text-[#F7F4EE] hover:bg-[#2F2B27]"
              >
                Run Lint Check
              </Button>
            </div>

            {lastCheckResult ? (
              <Alert
                variant={lastCheckResult.ok ? "default" : "destructive"}
                className={`border-[#332F2B] bg-[#171614] p-3 ${
                  lastCheckResult.ok ? "text-[#6EE7B7]" : "text-[#FDA29B]"
                }`}
              >
                <div className="mb-2 flex items-center gap-2 text-xs font-medium">
                  {lastCheckResult.ok ? (
                    <CheckCircle2 className="size-4 text-[#34B87A]" />
                  ) : (
                    <XCircle className="size-4 text-[#F04438]" />
                  )}
                  <span
                    className={
                      lastCheckResult.ok ? "text-[#6EE7B7]" : "text-[#FDA29B]"
                    }
                  >
                    npm run {lastCheckResult.script}{" "}
                    {lastCheckResult.ok ? "passed" : "failed"}
                  </span>
                </div>
                <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed whitespace-pre-wrap text-[#C4BEB5]">
                  {lastCheckResult.output || "(no output)"}
                </pre>
              </Alert>
            ) : (
              <p className="text-xs text-[#8E877E]">
                Run a build or lint check to inspect compiler diagnostics inside
                the sandbox pod.
              </p>
            )}
          </div>
        )}

        {bottomTab === "packages" && (
          <div className="flex h-full flex-col gap-3 overflow-y-auto p-3">
            <form onSubmit={handleInstall} className="flex gap-2">
              <input
                type="text"
                value={pkgInput}
                onChange={(e) => setPkgInput(e.target.value)}
                placeholder="Install npm packages (e.g. lucide-react axios)"
                className="h-8 flex-1 rounded-md border border-[#332F2B] bg-[#171614] px-3 font-mono text-xs text-[#F7F4EE] placeholder-[#5E5850] focus:border-[#FA520F] focus:outline-none"
              />
              <Button
                type="submit"
                size="sm"
                disabled={!sandboxId || !pkgInput.trim() || installPackages.isPending}
                className="h-8 bg-[#C93B04] px-3 text-xs text-white hover:bg-[#FA520F]"
              >
                {installPackages.isPending ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    <span>Installing…</span>
                  </>
                ) : (
                  <>
                    <Package className="size-3.5" />
                    <span>Install</span>
                  </>
                )}
              </Button>
            </form>

            {pkgHistory.length === 0 ? (
              <p className="text-xs text-[#8E877E]">
                Packages installed via npm appear here with their install output.
              </p>
            ) : (
              <div className="space-y-2">
                {pkgHistory.map((item, idx) => (
                  <Alert
                    variant={item.ok ? "default" : "destructive"}
                    key={idx}
                    className={`border-[#332F2B] bg-[#171614] p-2.5 font-mono text-xs ${
                      item.ok ? "text-[#6EE7B7]" : "text-[#FDA29B]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <AlertTitle className="text-xs">
                        {item.ok
                          ? item.message
                          : `${item.message}: ${item.packages.join(" ")}`}
                      </AlertTitle>
                      <div className="flex items-center gap-2">
                        {!item.ok && item.status && (
                          <Badge variant="destructive">HTTP {item.status}</Badge>
                        )}
                        <span className="text-[10px] text-[#8E877E]">
                          {item.at}
                        </span>
                      </div>
                    </div>
                    {item.output && (
                      <AlertDescription>
                        <pre className="max-h-48 overflow-auto whitespace-pre-wrap break-words text-[11px] leading-relaxed text-[#C4BEB5]">
                        {item.output}
                      </pre>
                      </AlertDescription>
                    )}
                  </Alert>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
