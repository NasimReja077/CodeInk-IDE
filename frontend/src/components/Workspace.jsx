import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Loader2 } from "lucide-react";
import {
  setLeftSidebarOpen,
  setRightChatOpen,
  setTerminalOpen,
} from "@/app/ui.slice";
import { sandboxApi } from "@/features/sandbox/api/sandbox.api";
import {
  sandboxOpened,
  sandboxStatusUpdated,
} from "@/features/sandbox/store/sandboxSlice";
import {
  useProject,
  useSandboxStatus,
} from "@/features/sandbox/hooks/useProjects";
import { getFileLanguage } from "@/features/files/buildTree";
import TopBar from "./TopBar";
import FileExplorer from "@/features/files/pages/FileExplorer";
import FileViewer from "@/features/files/pages/FileViewer";
import PreviewFrame from "@/features/preview/pages/PreviewFrame";
import Terminal from "@/features/terminal/pages/Terminal";
import AiChat from "@/features/chat/pages/AiChat";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { Button } from "@/components/ui/button";

export default function Workspace() {
  const { id: projectId } = useParams();
  const dispatch = useDispatch();

  const sandboxId = useSelector((s) => s.sandbox.id);
  const storeProjectId = useSelector((s) => s.sandbox.projectId);
  const running = useSelector((s) => s.sandbox.running);

  const leftOpen = useSelector((s) => s.ui.leftSidebarOpen);
  const rightOpen = useSelector((s) => s.ui.rightChatOpen);
  const terminalOpen = useSelector((s) => s.ui.terminalOpen);
  const workspaceView = useSelector((s) => s.ui.workspaceView);
  const activeFile = useSelector((s) => s.ui.activeFile);
  const cursorPos = useSelector((s) => s.ui.cursorPos);
  const wordWrap = useSelector((s) => s.ui.wordWrap);

  const leftPanelRef = useRef(null);
  const rightPanelRef = useRef(null);
  const terminalPanelRef = useRef(null);

  const [booting, setBooting] = useState(false);
  const [bootError, setBootError] = useState(null);
  const [lastCheckResult, setLastCheckResult] = useState(null);

  const { data: project } = useProject(projectId);
  const { data: podStatus } = useSandboxStatus(projectId, {
    enabled: Boolean(projectId),
    refetchInterval: 10000,
  });

  useEffect(() => {
    if (podStatus) {
      dispatch(sandboxStatusUpdated(podStatus));
    }
  }, [podStatus, dispatch]);

  // Ensure sandbox pod is started & token is hydrated when entering /workspace/:id
  useEffect(() => {
    if (!projectId) return;
    if (storeProjectId === projectId && sandboxId) return;

    let cancelled = false;
    const boot = async () => {
      setBooting(true);
      setBootError(null);
      try {
        const proj = project || (await sandboxApi.getProject(projectId));
        const started = await sandboxApi.startSandbox(projectId);
        if (!cancelled) {
          dispatch(
            sandboxOpened({
              ...started,
              projectId,
              projectTitle: proj?.title || "Workspace",
            })
          );
        }
      } catch (err) {
        if (!cancelled) {
          setBootError(
            err?.response?.data?.message || "Could not start sandbox pod."
          );
        }
      } finally {
        if (!cancelled) setBooting(false);
      }
    };
    boot();

    return () => {
      cancelled = true;
    };
  }, [projectId, project, storeProjectId, sandboxId, dispatch]);

  const toggleLeftPanel = () => {
    const panel = leftPanelRef.current;
    if (!panel) return;
    if (panel.isCollapsed()) {
      panel.expand();
      dispatch(setLeftSidebarOpen(true));
    } else {
      panel.collapse();
      dispatch(setLeftSidebarOpen(false));
    }
  };

  const toggleRightPanel = () => {
    const panel = rightPanelRef.current;
    if (!panel) return;
    if (panel.isCollapsed()) {
      panel.expand();
      dispatch(setRightChatOpen(true));
    } else {
      panel.collapse();
      dispatch(setRightChatOpen(false));
    }
  };

  const toggleTerminalPanel = () => {
    const panel = terminalPanelRef.current;
    if (!panel) return;
    if (panel.isCollapsed()) {
      panel.expand();
      dispatch(setTerminalOpen(true));
    } else {
      panel.collapse();
      dispatch(setTerminalOpen(false));
    }
  };

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#121110] text-[#F7F4EE]">
      <TopBar
        onToggleLeft={toggleLeftPanel}
        onToggleRight={toggleRightPanel}
        onToggleTerminal={toggleTerminalPanel}
        onCheckResult={setLastCheckResult}
      />

      {booting && !sandboxId ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 bg-[#121110] p-6">
          <div className="flex items-center gap-3 rounded-xl border border-[#47423C] bg-[#1E1C1A] px-6 py-4">
            <Loader2 className="size-5 animate-spin text-[#FA520F]" />
            <div>
              <p className="text-sm font-medium text-[#F7F4EE]">
                Starting Kubernetes sandbox pod…
              </p>
              <p className="font-mono text-xs text-[#8E877E]">
                Mounting project template and agent sidecar
              </p>
            </div>
          </div>
        </div>
      ) : bootError && !sandboxId ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 bg-[#121110] p-6 text-center">
          <p className="max-w-md rounded-lg border border-[#F04438]/35 bg-[#2D1514] px-4 py-3 text-sm text-[#FDA29B]">
            {bootError}
          </p>
          <Button
            type="button"
            onClick={() => window.location.reload()}
            className="bg-[#C93B04] text-white hover:bg-[#FA520F]"
          >
            Retry Launch
          </Button>
        </div>
      ) : (
        /* Main 4-Zone Resizable IDE Grid */
        <div className="min-h-0 flex-1 overflow-hidden">
          <ResizablePanelGroup orientation="horizontal" id="ide-main-group">
            {/* Zone 1: Left Collapsible File Explorer */}
            <ResizablePanel
              id="ide-explorer"
              panelRef={leftPanelRef}
              defaultSize="18%"
              minSize="12%"
              maxSize="34%"
              collapsible
              collapsedSize="0%"
              onResize={(size) => {
                const collapsed = size.asPercentage === 0;
                if (collapsed !== !leftOpen) {
                  dispatch(setLeftSidebarOpen(!collapsed));
                }
              }}
            >
              <FileExplorer onCollapse={toggleLeftPanel} />
            </ResizablePanel>

            <ResizableHandle withHandle />

            {/* Zone 2 & 3: Center (Editor + Preview on top, Terminal + Logs on bottom) */}
            <ResizablePanel id="ide-center" defaultSize="57%" minSize="30%">
              <ResizablePanelGroup orientation="vertical" id="ide-center-vgroup">
                {/* Top: Editor & Live Preview */}
                <ResizablePanel id="ide-top-split" defaultSize="68%" minSize="25%">
                  {workspaceView === "code" ? (
                    <FileViewer />
                  ) : workspaceView === "preview" ? (
                    <PreviewFrame />
                  ) : (
                    <ResizablePanelGroup
                      orientation="horizontal"
                      id="ide-code-preview-split"
                    >
                      <ResizablePanel
                        id="ide-editor-pane"
                        defaultSize="55%"
                        minSize="25%"
                      >
                        <FileViewer />
                      </ResizablePanel>
                      <ResizableHandle withHandle />
                      <ResizablePanel
                        id="ide-preview-pane"
                        defaultSize="45%"
                        minSize="25%"
                      >
                        <PreviewFrame />
                      </ResizablePanel>
                    </ResizablePanelGroup>
                  )}
                </ResizablePanel>

                <ResizableHandle withHandle />

                {/* Bottom: Multi-Terminal & Split Dev Logs Drawer */}
                <ResizablePanel
                  id="ide-terminal-drawer"
                  panelRef={terminalPanelRef}
                  defaultSize="32%"
                  minSize="14%"
                  maxSize="65%"
                  collapsible
                  collapsedSize="0%"
                  onResize={(size) => {
                    const collapsed = size.asPercentage === 0;
                    if (collapsed !== !terminalOpen) {
                      dispatch(setTerminalOpen(!collapsed));
                    }
                  }}
                >
                  <Terminal
                    lastCheckResult={lastCheckResult}
                    onCheckResult={setLastCheckResult}
                  />
                </ResizablePanel>
              </ResizablePanelGroup>
            </ResizablePanel>

            <ResizableHandle withHandle />

            {/* Zone 4: Right Collapsible AI Assistant */}
            <ResizablePanel
              id="ide-ai-chat"
              panelRef={rightPanelRef}
              defaultSize="25%"
              minSize="16%"
              maxSize="42%"
              collapsible
              collapsedSize="0%"
              onResize={(size) => {
                const collapsed = size.asPercentage === 0;
                if (collapsed !== !rightOpen) {
                  dispatch(setRightChatOpen(!collapsed));
                }
              }}
            >
              <AiChat onCollapse={toggleRightPanel} />
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      )}

      {/* IDE Bottom Status Bar (26px) */}
      <footer className="flex h-[26px] shrink-0 items-center justify-between border-t border-[#332F2B] bg-[#0D0C0B] px-3 font-mono text-[11px] text-[#8E877E]">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={running ? "text-[#34B87A]" : "text-[#FFB83E]"}
          >
            Pod: {running ? "Connected" : "Stopped"}
          </span>
          {activeFile && (
            <>
              <span className="truncate text-[#C4BEB5]">{activeFile}</span>
              <span className="hidden tabular-nums sm:inline">
                Ln {cursorPos.line}, Col {cursorPos.col}
              </span>
            </>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden sm:inline">
            {wordWrap ? "Word Wrap" : "H-Scroll"}
          </span>
          {activeFile && (
            <span className="hidden uppercase sm:inline">
              {getFileLanguage(activeFile)}
            </span>
          )}
          <span className="hidden sm:inline">UTF-8</span>
          <span className="text-[#F7F4EE]">Sync Agent: Active</span>
        </div>
      </footer>
    </div>
  );
}
