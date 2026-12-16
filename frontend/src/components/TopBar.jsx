import { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Play,
  Share2,
  Square,
  TerminalSquare,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import {
  setBottomTab,
  setWorkspaceView,
  toggleLeftSidebar,
  toggleRightChat,
  toggleTerminal,
} from "@/app/ui.slice";
import {
  useCheckProject,
  useDownloadZip,
  useInstallPackages,
} from "@/features/files/hooks/useFiles";
import {
  useStartSandbox,
  useStopSandbox,
} from "@/features/sandbox/hooks/useProjects";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export default function TopBar({
  onToggleLeft,
  onToggleRight,
  onToggleTerminal,
  onCheckResult,
}) {
  const dispatch = useDispatch();
  const sandboxId = useSelector((s) => s.sandbox.id);
  const projectId = useSelector((s) => s.sandbox.projectId);
  const projectTitle = useSelector((s) => s.sandbox.projectTitle);
  const previewUrl = useSelector((s) => s.sandbox.previewUrl);
  const running = useSelector((s) => s.sandbox.running);

  const leftOpen = useSelector((s) => s.ui.leftSidebarOpen);
  const rightOpen = useSelector((s) => s.ui.rightChatOpen);
  const terminalOpen = useSelector((s) => s.ui.terminalOpen);
  const workspaceView = useSelector((s) => s.ui.workspaceView);

  const [shareOpen, setShareOpen] = useState(false);
  const [pkgOpen, setPkgOpen] = useState(false);
  const [pkgText, setPkgText] = useState("");
  const [copiedKey, setCopiedKey] = useState("");

  const startSandbox = useStartSandbox();
  const stopSandbox = useStopSandbox();
  const downloadZip = useDownloadZip();
  const installPackages = useInstallPackages();
  const checkProject = useCheckProject();

  const resolvedPreviewUrl =
    previewUrl ||
    (sandboxId ? `/api/sandbox/preview/${encodeURIComponent(sandboxId)}/` : "");

  const handleInstall = (e) => {
    e.preventDefault();
    const list = pkgText
      .split(/[\s,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!list.length) return;
    installPackages.mutate(list, {
      onSuccess: () => {
        setPkgText("");
        setPkgOpen(false);
      },
    });
  };

  const handleRunCheck = () => {
    if (!sandboxId) return;
    checkProject.mutate("build", {
      onSuccess: (res) => {
        onCheckResult?.({ script: "build", ...res });
        dispatch(setBottomTab("checks"));
      },
    });
  };

  const handleCopy = async (key, value) => {
    await navigator.clipboard.writeText(value);
    setCopiedKey(key);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopiedKey(""), 1600);
  };

  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-[#332F2B] bg-[#171614] px-3 text-[#F7F4EE]">
      {/* Left: Back, Brand, Project Title, Pod Status */}
      <div className="flex min-w-0 items-center gap-2">
        <Link
          to="/projects"
          title="Back to Projects"
          className="flex size-7 shrink-0 items-center justify-center rounded text-[#C4BEB5] transition-colors hover:bg-[#262320] hover:text-[#F7F4EE]"
        >
          <ArrowLeft className="size-4" />
        </Link>
        <span className="h-4 w-px shrink-0 bg-[#332F2B]" aria-hidden="true" />
        <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-[#C93B04] text-white">
          <Zap className="size-3.5" />
        </div>
        <span className="max-w-[160px] truncate text-sm font-semibold text-[#F7F4EE] sm:max-w-[220px]">
          {projectTitle || "Workspace"}
        </span>

        {running ? (
          <span className="hidden items-center gap-1.5 rounded-full bg-[#13291F] px-2.5 py-0.5 text-xs font-medium text-[#6EE7B7] sm:inline-flex">
            <span className="size-1.5 rounded-full bg-[#34B87A]" />
            Running
          </span>
        ) : (
          <span className="hidden items-center gap-1.5 rounded-full border border-[#332F2B] bg-[#262320] px-2.5 py-0.5 text-xs font-medium text-[#8E877E] sm:inline-flex">
            <span className="size-1.5 rounded-full bg-[#8E877E]" />
            Stopped
          </span>
        )}

        {projectId &&
          (running ? (
            <button
              type="button"
              disabled={stopSandbox.isPending}
              onClick={() => stopSandbox.mutate(projectId)}
              title="Stop Sandbox Pod"
              className="hidden h-7 items-center gap-1 rounded border border-[#332F2B] bg-[#262320] px-2 text-xs text-[#C4BEB5] hover:bg-[#2F2B27] hover:text-[#F7F4EE] md:inline-flex"
            >
              {stopSandbox.isPending ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <Square className="size-3 text-[#F04438]" />
              )}
              <span>Stop</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={startSandbox.isPending}
              onClick={() =>
                startSandbox.mutate({ projectId, projectTitle })
              }
              title="Start Sandbox Pod"
              className="hidden h-7 items-center gap-1 rounded border border-[#34B87A]/40 bg-[#13291F] px-2 text-xs text-[#6EE7B7] hover:bg-[#19382a] md:inline-flex"
            >
              {startSandbox.isPending ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <Play className="size-3" />
              )}
              <span>Start</span>
            </button>
          ))}
      </div>

      {/* Center: Code / Preview / Split Switcher */}
      <div className="hidden items-center lg:flex">
        <div
          role="tablist"
          aria-label="Workspace layout mode"
          className="inline-flex items-center gap-0.5 rounded-md border border-[#332F2B] bg-[#0D0C0B] p-0.5"
        >
          {[
            { id: "code", label: "Code" },
            { id: "preview", label: "Preview" },
            { id: "split", label: "Split" },
          ].map((mode) => {
            const active = workspaceView === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => dispatch(setWorkspaceView(mode.id))}
                className={`h-7 rounded px-3 text-xs font-medium transition-colors ${
                  active
                    ? "border border-[#47423C] bg-[#262320] text-[#F7F4EE]"
                    : "text-[#8E877E] hover:text-[#F7F4EE]"
                }`}
              >
                {mode.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Pane Toggles, Tools, Share, Open New Tab, Download ZIP */}
      <div className="flex shrink-0 items-center gap-1.5">
        {/* Sidebar & Drawer Toggles */}
        <div className="flex items-center gap-0.5 rounded-md border border-[#332F2B] bg-[#0D0C0B] p-0.5">
          <button
            type="button"
            onClick={() =>
              onToggleLeft ? onToggleLeft() : dispatch(toggleLeftSidebar())
            }
            title={leftOpen ? "Collapse Left Explorer" : "Expand Left Explorer"}
            className={`flex size-7 items-center justify-center rounded transition-colors ${
              leftOpen
                ? "bg-[#262320] text-[#F7F4EE]"
                : "text-[#8E877E] hover:text-[#F7F4EE]"
            }`}
          >
            {leftOpen ? (
              <PanelLeftClose className="size-3.5" />
            ) : (
              <PanelLeftOpen className="size-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              onToggleTerminal ? onToggleTerminal() : dispatch(toggleTerminal())
            }
            title={terminalOpen ? "Hide Terminal Drawer" : "Show Terminal Drawer"}
            className={`flex size-7 items-center justify-center rounded transition-colors ${
              terminalOpen
                ? "bg-[#262320] text-[#FFB83E]"
                : "text-[#8E877E] hover:text-[#F7F4EE]"
            }`}
          >
            <TerminalSquare className="size-3.5" />
          </button>

          <button
            type="button"
            onClick={() =>
              onToggleRight ? onToggleRight() : dispatch(toggleRightChat())
            }
            title={rightOpen ? "Collapse AI Chat" : "Expand AI Chat"}
            className={`flex size-7 items-center justify-center rounded transition-colors ${
              rightOpen
                ? "bg-[#262320] text-[#FA520F]"
                : "text-[#8E877E] hover:text-[#F7F4EE]"
            }`}
          >
            {rightOpen ? (
              <PanelRightClose className="size-3.5" />
            ) : (
              <PanelRightOpen className="size-3.5" />
            )}
          </button>
        </div>

        {/* Install Package Popover */}
        <Popover open={pkgOpen} onOpenChange={setPkgOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!sandboxId}
              className="hidden h-8 border-[#47423C] bg-[#262320] px-2.5 text-xs text-[#F7F4EE] hover:bg-[#2F2B27] xl:inline-flex"
            >
              <Package className="size-3.5 text-[#FFB83E]" />
              <span>Install</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            className="w-72 border-[#47423C] bg-[#1E1C1A] p-3 text-[#F7F4EE]"
          >
            <form onSubmit={handleInstall} className="flex flex-col gap-2.5">
              <Label className="text-xs font-medium text-[#C4BEB5]">
                Install npm packages
              </Label>
              <Input
                value={pkgText}
                onChange={(e) => setPkgText(e.target.value)}
                placeholder="e.g. axios lucide-react"
                className="h-8 border-[#47423C] bg-[#0D0C0B] font-mono text-xs text-[#F7F4EE]"
              />
              <Button
                type="submit"
                size="sm"
                disabled={!pkgText.trim() || installPackages.isPending}
                className="h-8 bg-[#C93B04] text-xs text-white hover:bg-[#FA520F]"
              >
                {installPackages.isPending ? "Installing…" : "Install Packages"}
              </Button>
            </form>
          </PopoverContent>
        </Popover>

        {/* Run Check */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!sandboxId || checkProject.isPending}
          onClick={handleRunCheck}
          className="hidden h-8 border-[#47423C] bg-[#262320] px-2.5 text-xs text-[#F7F4EE] hover:bg-[#2F2B27] xl:inline-flex"
        >
          {checkProject.isPending ? (
            <Loader2 className="size-3.5 animate-spin text-[#FFB83E]" />
          ) : (
            <CheckCircle2 className="size-3.5 text-[#34B87A]" />
          )}
          <span>Check</span>
        </Button>

        {/* Share Tab / Button */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setShareOpen(true)}
          className="h-8 border-[#47423C] bg-[#262320] px-2.5 text-xs text-[#F7F4EE] hover:bg-[#2F2B27]"
        >
          <Share2 className="size-3.5 text-[#FFB83E]" />
          <span className="hidden sm:inline">Share</span>
        </Button>

        {/* Open in New Tab */}
        {resolvedPreviewUrl ? (
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-8 border-[#47423C] bg-[#262320] px-2.5 text-xs text-[#F7F4EE] hover:bg-[#2F2B27]"
          >
            <a
              href={resolvedPreviewUrl}
              target="_blank"
              rel="noreferrer"
              title="Open preview in new tab"
            >
              <ExternalLink className="size-3.5 text-[#C4BEB5]" />
              <span className="hidden md:inline">Open Tab</span>
            </a>
          </Button>
        ) : (
          <Button
            type="button"
            disabled
            variant="outline"
            size="sm"
            className="h-8 border-[#332F2B] bg-[#262320] px-2.5 text-xs text-[#5E5850]"
          >
            <ExternalLink className="size-3.5" />
            <span className="hidden md:inline">Open Tab</span>
          </Button>
        )}

        {/* Download Full Project ZIP */}
        <Button
          type="button"
          size="sm"
          disabled={!sandboxId || downloadZip.isPending}
          onClick={() => downloadZip.mutate()}
          className="h-8 bg-[#C93B04] px-3 text-xs font-medium text-white hover:bg-[#FA520F]"
        >
          {downloadZip.isPending ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Download className="size-3.5" />
          )}
          <span className="hidden sm:inline">Download ZIP</span>
        </Button>
      </div>

      {/* Share Project Dialog */}
      <Dialog open={shareOpen} onOpenChange={setShareOpen}>
        <DialogContent className="border-[#47423C] bg-[#1E1C1A] text-[#F7F4EE] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-[#F7F4EE]">
              Share “{projectTitle || "Workspace"}”
            </DialogTitle>
            <DialogDescription className="text-xs text-[#C4BEB5]">
              Share the workspace URL or live sandbox preview URL.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs text-[#8E877E]">Workspace Link</Label>
              <div className="flex gap-2">
                <Input
                  readOnly
                  value={window.location.href}
                  className="h-9 border-[#332F2B] bg-[#0D0C0B] font-mono text-xs text-[#F7F4EE]"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleCopy("ws", window.location.href)}
                  className="h-9 border-[#47423C] bg-[#262320] text-[#F7F4EE]"
                >
                  {copiedKey === "ws" ? (
                    <Check className="size-3.5 text-[#34B87A]" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </Button>
              </div>
            </div>

            {resolvedPreviewUrl && (
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-ink-muted">
                  Live Sandbox Preview URL
                </Label>
                <div className="flex gap-2">
                  <Input
                    readOnly
                    value={resolvedPreviewUrl}
                    className="h-9 border-outline bg-surface-inset font-mono text-xs text-[#6EE7B7]"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopy("prev", resolvedPreviewUrl)}
                    className="h-9 border-[#47423C] bg-[#262320] text-[#F7F4EE]"
                  >
                    {copiedKey === "prev" ? (
                      <Check className="size-3.5 text-[#34B87A]" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </header>
  );
}
