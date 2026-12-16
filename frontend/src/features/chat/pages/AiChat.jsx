import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ArrowUp,
  Check,
  CheckCircle2,
  Copy,
  FileCode2,
  Loader2,
  MessageSquarePlus,
  PanelRightClose,
  Plus,
  Sparkles,
  Square,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  addContextFile,
  clearChat,
  removeContextFile,
} from "../store/chatSlice";
import { useAgentRun } from "../hooks/useAgentRun";
import { useSaveFile } from "../../files/hooks/useFiles";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";

function CodeSnippet({ className, children }) {
  const activeFile = useSelector((s) => s.ui.activeFile);
  const saveFile = useSaveFile();
  const [copied, setCopied] = useState(false);

  const codeText = String(children).replace(/\n$/, "");
  const isBlock = Boolean(className) || codeText.includes("\n");

  if (!isBlock) {
    return (
      <code className="rounded border border-[#332F2B] bg-[#0D0C0B] px-1 py-0.5 font-mono text-[11px] text-[#FFD06A]">
        {children}
      </code>
    );
  }

  const lang = className?.replace("language-", "") || "code";

  const handleCopy = () => {
    navigator.clipboard.writeText(codeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleApply = () => {
    if (!activeFile) {
      toast.info("Open a file first to apply code directly");
      return;
    }
    saveFile.mutate({ path: activeFile, content: codeText });
  };

  return (
    <div className="my-2 overflow-hidden rounded-md border border-[#47423C] bg-[#0D0C0B]">
      <div className="flex h-7 items-center justify-between border-b border-[#332F2B] bg-[#262320] px-2.5 font-mono text-[11px] text-[#8E877E]">
        <span className="uppercase">{lang}</span>
        <div className="flex items-center gap-2">
          {activeFile && (
            <button
              type="button"
              onClick={handleApply}
              className="inline-flex items-center gap-1 text-[#FFB83E] hover:text-[#FFD06A]"
            >
              <Check className="size-3" />
              <span>Apply</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 hover:text-[#F7F4EE]"
          >
            {copied ? (
              <Check className="size-3 text-[#34B87A]" />
            ) : (
              <Copy className="size-3" />
            )}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>
      </div>
      <pre className="overflow-x-auto p-2.5 font-mono text-xs leading-relaxed text-[#F7F4EE]">
        <code>{codeText}</code>
      </pre>
    </div>
  );
}

function StepTrace({ steps }) {
  if (!steps?.length) return null;
  const doneCount = steps.filter((s) => s.state !== "running").length;

  return (
    <div className="rounded-md border border-[#47423C] bg-[#1E1C1A] px-3 py-2">
      <Trace>
        <TraceCollapsible defaultOpen={steps.some((s) => s.state === "running")}>
          <TraceCollapsibleTrigger className="w-full justify-between text-xs font-medium text-[#F7F4EE]">
            <TraceLine>
              <TraceIcon>
                {doneCount < steps.length ? (
                  <Loader2 className="size-3.5 animate-spin text-[#FFB83E]" />
                ) : (
                  <CheckCircle2 className="size-3.5 text-[#34B87A]" />
                )}
              </TraceIcon>
              <TraceTitle className="text-xs text-[#F7F4EE]">
                {doneCount < steps.length
                  ? `Running tool steps (${doneCount}/${steps.length})`
                  : `${steps.length} tool ${steps.length === 1 ? "step" : "steps"} completed`}
              </TraceTitle>
            </TraceLine>
          </TraceCollapsibleTrigger>

          <TraceCollapsibleContent className="border-[#332F2B]">
            <div className="flex flex-col gap-1.5 font-mono text-[11px]">
              {steps.map((step) => {
                const target =
                  step.input?.file ||
                  step.input?.files ||
                  step.input?.query ||
                  (Array.isArray(step.input?.packages)
                    ? step.input.packages.join(", ")
                    : "");
                return (
                  <div
                    key={step.id}
                    className="flex flex-col gap-0.5 rounded border border-[#332F2B] bg-[#0D0C0B] px-2 py-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-[#F7F4EE]">
                        {step.state === "running" && (
                          <Loader2 className="size-3 animate-spin text-[#FFB83E]" />
                        )}
                        {step.state === "ok" && (
                          <CheckCircle2 className="size-3 text-[#34B87A]" />
                        )}
                        {step.state === "failed" && (
                          <XCircle className="size-3 text-[#F04438]" />
                        )}
                        <span>{step.name}</span>
                      </span>
                      {target && (
                        <TraceDescription className="max-w-[140px] truncate text-[10px] text-[#FFB83E]">
                          {String(target)}
                        </TraceDescription>
                      )}
                    </div>
                    {step.summary &&
                      (step.state === "failed" ? (
                        <Alert
                          variant="destructive"
                          className="mt-1 border-[#F04438]/35 bg-[#2D1514] px-2 py-1.5 text-[#FDA29B]"
                        >
                          <AlertTitle className="text-[10px]">
                            {step.name} failed
                          </AlertTitle>
                          <AlertDescription className="mt-1">
                            <pre className="max-h-32 overflow-auto whitespace-pre-wrap break-words font-mono text-[10px] leading-relaxed">
                              {step.summary}
                            </pre>
                          </AlertDescription>
                        </Alert>
                      ) : (
                        <span className="whitespace-pre-wrap break-words text-[10px] text-[#8E877E]">
                          {step.summary}
                        </span>
                      ))}
                  </div>
                );
              })}
            </div>
          </TraceCollapsibleContent>
        </TraceCollapsible>
      </Trace>
    </div>
  );
}

export default function AiChat({ onCollapse }) {
  const dispatch = useDispatch();
  const sandboxId = useSelector((s) => s.sandbox.id);
  const projectTitle = useSelector((s) => s.sandbox.projectTitle);
  const activeFile = useSelector((s) => s.ui.activeFile);
  const openFiles = useSelector((s) => s.ui.openFiles);
  const messages = useSelector((s) => s.chat.messages);
  const status = useSelector((s) => s.chat.status);
  const contextFiles = useSelector((s) => s.chat.contextFiles);

  const { send, stop, running } = useAgentRun();
  const [input, setInput] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, status]);

  const submit = () => {
    if (!input.trim() || running || !sandboxId) return;
    send(input);
    setInput("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <aside className="flex h-full flex-col justify-between overflow-hidden bg-[#171614] text-[#F7F4EE]">
      {/* Header */}
      <div className="flex h-9 shrink-0 items-center justify-between border-b border-[#332F2B] bg-[#1E1C1A]/80 px-3">
        <div className="flex items-center gap-2">
          <span className="flex size-5 items-center justify-center rounded border border-[#FFB83E]/30 bg-[#2C2212]">
            <Sparkles className="size-3 text-[#FFB83E]" />
          </span>
          <span className="text-[11px] font-semibold tracking-wider text-[#F7F4EE] uppercase">
            AI Assistant
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            title="New chat"
            onClick={() => dispatch(clearChat())}
            className="flex size-6 items-center justify-center rounded text-[#8E877E] hover:bg-[#262320] hover:text-[#F7F4EE]"
          >
            <MessageSquarePlus className="size-3.5" />
          </button>
          {onCollapse && (
            <button
              type="button"
              title="Collapse AI Assistant"
              onClick={onCollapse}
              className="flex size-6 items-center justify-center rounded text-[#8E877E] hover:bg-[#262320] hover:text-[#F7F4EE]"
            >
              <PanelRightClose className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Context Sub-bar */}
      <div className="flex h-8 shrink-0 items-center justify-between border-b border-[#332F2B] bg-[#0D0C0B] px-3 font-mono text-[11px]">
        <span className="truncate text-[#C4BEB5]">
          {projectTitle || "Sandbox Workspace"}
        </span>
        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] ${
            running
              ? "bg-[#2C2212] text-[#FFD06A]"
              : sandboxId
              ? "bg-[#13291F] text-[#6EE7B7]"
              : "bg-[#262320] text-[#8E877E]"
          }`}
        >
          <span
            className={`size-1.5 rounded-full ${
              running
                ? "animate-pulse bg-[#FFB83E]"
                : sandboxId
                ? "bg-[#34B87A]"
                : "bg-[#8E877E]"
            }`}
          />
          {running ? status || "Working…" : sandboxId ? "Ready" : "Offline"}
        </span>
      </div>

      {/* Messages */}
      <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-3">
        {messages.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-2 text-center">
            <div className="flex size-10 items-center justify-center rounded-xl border border-[#47423C] bg-[#262320] text-[#FA520F]">
              <Sparkles className="size-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-[#F7F4EE]">
                CodeInk Co-Builder
              </h3>
              <p className="text-xs leading-relaxed text-[#8E877E]">
                Ask me to build new components, fix bugs, install npm packages,
                or verify your Vite build inside this pod.
              </p>
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            if (msg.role === "user") {
              return (
                <div
                  key={msg.id}
                  className="max-w-[92%] self-end rounded-lg rounded-tr-xs border border-[#47423C] bg-[#262320] px-3 py-2 text-xs leading-relaxed text-[#F7F4EE]"
                >
                  {msg.contextFiles?.length > 0 && (
                    <div className="mb-1.5 flex flex-wrap gap-1">
                      {msg.contextFiles.map((f) => (
                        <span
                          key={f}
                          className="rounded border border-[#332F2B] bg-[#0D0C0B] px-1.5 py-0.5 font-mono text-[10px] text-[#FFB83E]"
                        >
                          @{f.split("/").pop()}
                        </span>
                      ))}
                    </div>
                  )}
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>
              );
            }

            return (
              <div key={msg.id} className="flex flex-col gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="flex size-4 items-center justify-center rounded-full border border-[#FA520F]/40 bg-[#2E1912]">
                    <Sparkles className="size-2.5 text-[#FA520F]" />
                  </span>
                  <span className="text-xs font-medium text-[#F7F4EE]">
                    CodeInk Agent
                  </span>
                </div>

                <StepTrace steps={msg.steps} />
                {!msg.steps.length && msg.text && !running && (
                  <span className="w-fit rounded border border-[#332F2B] bg-[#1E1C1A] px-2 py-0.5 font-mono text-[10px] text-[#8E877E]">
                    No tools were called for this reply
                  </span>
                )}

                {msg.text ? (
                  <div className="prose prose-invert prose-xs max-w-none text-xs leading-relaxed text-[#C4BEB5]">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        code: CodeSnippet,
                      }}
                    >
                      {msg.text}
                    </ReactMarkdown>
                  </div>
                ) : (
                  running &&
                  msg.id === messages.at(-1)?.id && (
                    <div className="flex items-center gap-2 text-xs text-[#8E877E]">
                      <Loader2 className="size-3.5 animate-spin text-[#FA520F]" />
                      <span>{status || "Thinking…"}</span>
                    </div>
                  )
                )}

                {msg.error && (
                  <div className="space-y-2">
                    <Alert
                      variant="destructive"
                      className="border-[#F04438]/35 bg-[#2D1514] text-[#FDA29B]"
                    >
                      <AlertTitle className="text-xs">
                        {msg.errorCode === "rate_limited"
                          ? "AI request rate limited"
                          : msg.errorCode === "model_unavailable"
                          ? "AI models unavailable"
                          : msg.errorCode === "step_limit"
                          ? "Agent step limit reached"
                          : "AI request failed"}
                      </AlertTitle>
                      <AlertDescription className="text-xs">
                        {msg.error}
                      </AlertDescription>
                    </Alert>
                    {msg.canContinue && msg.id === messages.at(-1)?.id && (
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        onClick={() =>
                          send(
                            msg.errorCode === "step_limit"
                              ? "Continue with the previous request using the current project state."
                              : messages
                                  .slice(0, -1)
                                  .reverse()
                                  .find((item) => item.role === "user")?.text ||
                                  ""
                          )
                        }
                        className="h-7 border-[#47423C] bg-[#262320] text-xs text-[#F7F4EE]"
                      >
                        {msg.errorCode === "step_limit" ? "Continue" : "Retry request"}
                      </Button>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Prompt Composer Dock */}
      <div className="flex shrink-0 flex-col gap-2 border-t border-[#332F2B] bg-[#171614] p-3">
        {/* Quick Suggestions */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {[
            "Add a responsive navbar",
            "Explain active file",
            "Run build check",
          ].map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={!sandboxId || running}
              onClick={() => send(prompt)}
              className="shrink-0 rounded-full border border-[#332F2B] bg-[#1E1C1A] px-2.5 py-0.5 text-[11px] text-[#C4BEB5] transition-colors hover:border-[#47423C] hover:bg-[#262320] hover:text-[#F7F4EE] disabled:opacity-45"
            >
              {prompt}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-1.5 rounded-lg border border-[#47423C] bg-[#1E1C1A] p-2.5 focus-within:border-[#FA520F]/70">
          {/* Context Chips */}
          <div className="flex flex-wrap items-center gap-1">
            {contextFiles.map((file) => (
              <span
                key={file}
                className="inline-flex items-center gap-1 rounded border border-[#332F2B] bg-[#262320] px-1.5 py-0.5 font-mono text-[10px] text-[#FFB83E]"
              >
                <span>@{file.split("/").pop()}</span>
                <button
                  type="button"
                  onClick={() => dispatch(removeContextFile(file))}
                  className="text-[#8E877E] hover:text-[#F7F4EE]"
                >
                  <X className="size-2.5" />
                </button>
              </span>
            ))}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] text-[#8E877E] hover:bg-[#262320] hover:text-[#F7F4EE]"
                >
                  <Plus className="size-2.5" />
                  <span>Context</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                className="w-52 border-[#47423C] bg-[#1E1C1A] text-[#F7F4EE]"
              >
                {activeFile && (
                  <DropdownMenuItem
                    onClick={() => dispatch(addContextFile(activeFile))}
                    className="cursor-pointer font-mono text-xs focus:bg-[#2F2B27]"
                  >
                    <FileCode2 className="mr-2 size-3.5 text-[#FFB83E]" />
                    Active: {activeFile.split("/").pop()}
                  </DropdownMenuItem>
                )}
                {openFiles
                  .filter((f) => f !== activeFile)
                  .map((f) => (
                    <DropdownMenuItem
                      key={f}
                      onClick={() => dispatch(addContextFile(f))}
                      className="cursor-pointer font-mono text-xs focus:bg-[#2F2B27]"
                    >
                      <FileCode2 className="mr-2 size-3.5 text-[#8E877E]" />
                      {f}
                    </DropdownMenuItem>
                  ))}
                {!activeFile && openFiles.length === 0 && (
                  <DropdownMenuItem disabled className="text-xs text-[#8E877E]">
                    Open a file to attach context
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={!sandboxId}
            placeholder={
              sandboxId
                ? "Ask AI to edit code, install packages, or debug…"
                : "Start sandbox pod to chat with AI…"
            }
            className="max-h-28 w-full resize-none bg-transparent text-xs leading-relaxed text-[#F7F4EE] placeholder-[#5E5850] focus:outline-none"
          />

          <div className="flex items-center justify-between border-t border-[#332F2B]/70 pt-1.5">
            <span className="font-mono text-[10px] text-[#8E877E]">
              Enter to send
            </span>
            {running ? (
              <Button
                type="button"
                size="xs"
                onClick={stop}
                className="h-7 rounded-md bg-[#2D1514] px-2.5 text-xs text-[#FDA29B] hover:bg-[#3e1d1c]"
              >
                <Square className="size-3" />
                <span>Stop</span>
              </Button>
            ) : (
              <Button
                type="button"
                size="xs"
                disabled={!input.trim() || !sandboxId}
                onClick={submit}
                className="h-7 rounded-md bg-[#C93B04] px-2.5 text-xs text-white hover:bg-[#FA520F]"
              >
                <span>Send</span>
                <ArrowUp className="size-3" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
