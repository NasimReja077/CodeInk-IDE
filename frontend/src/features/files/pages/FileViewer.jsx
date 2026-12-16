import { useCallback, useEffect, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Check,
  Code2,
  Copy,
  FileCode2,
  Loader2,
  Save,
  WrapText,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  closeFileTab,
  setActiveFile,
  setCursorPos,
  setFileDirty,
  toggleWordWrap,
} from "@/app/ui.slice";
import { FileTypeIcon } from "@/components/common/fileIconsMap";
import { getFileLanguage } from "../buildTree";
import { useFileContent, useSaveFile } from "../hooks/useFiles";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";

export default function FileViewer() {
  const dispatch = useDispatch();
  const sandboxId = useSelector((s) => s.sandbox.id);
  const openFiles = useSelector((s) => s.ui.openFiles);
  const activeFile = useSelector((s) => s.ui.activeFile);
  const dirtyFiles = useSelector((s) => s.ui.dirtyFiles);
  const wordWrap = useSelector((s) => s.ui.wordWrap);
  const cursorPos = useSelector((s) => s.ui.cursorPos);

  const editorRef = useRef(null);
  const gutterRef = useRef(null);
  const { copyToClipboard, isCopied } = useCopyToClipboard();

  const { data: fetchedContent, isLoading, isError } = useFileContent(
    sandboxId,
    activeFile
  );
  const saveFile = useSaveFile();

  const currentContent = useMemo(() => {
    if (!activeFile) return "";
    if (activeFile in dirtyFiles) return dirtyFiles[activeFile];
    return typeof fetchedContent === "string" ? fetchedContent : "";
  }, [activeFile, dirtyFiles, fetchedContent]);

  const isDirty = Boolean(activeFile && activeFile in dirtyFiles);

  const lines = useMemo(() => currentContent.split("\n"), [currentContent]);

  const handleSave = useCallback(() => {
    if (!activeFile || !isDirty || saveFile.isPending) return;
    saveFile.mutate({ path: activeFile, content: currentContent });
  }, [activeFile, isDirty, currentContent, saveFile]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        if (!activeFile) return;
        e.preventDefault();
        if (isDirty) {
          saveFile.mutate({ path: activeFile, content: currentContent });
        } else {
          toast.info("No unsaved changes");
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeFile, isDirty, currentContent, saveFile]);

  const updateCursorFromEl = (el) => {
    if (!el) return;
    const pos = el.selectionStart || 0;
    const before = el.value.slice(0, pos);
    const split = before.split("\n");
    dispatch(
      setCursorPos({
        line: split.length,
        col: split[split.length - 1].length + 1,
      })
    );
  };

  const handleChange = (e) => {
    if (!activeFile) return;
    const val = e.target.value;
    dispatch(setFileDirty({ path: activeFile, content: val }));
    updateCursorFromEl(e.target);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const nextVal = `${el.value.slice(0, start)}  ${el.value.slice(end)}`;
      dispatch(setFileDirty({ path: activeFile, content: nextVal }));
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + 2;
        updateCursorFromEl(el);
      });
    }
  };

  const handleScroll = (e) => {
    if (gutterRef.current) {
      gutterRef.current.scrollTop = e.currentTarget.scrollTop;
    }
  };

  if (!activeFile) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 bg-[#121110] p-6 text-center">
        <div className="flex size-14 items-center justify-center rounded-xl border border-[#332F2B] bg-[#1E1C1A] text-[#FA520F]">
          <FileCode2 className="size-7" />
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-[#F7F4EE]">
            No file selected
          </h3>
          <p className="max-w-xs text-xs text-[#8E877E]">
            Pick any file from the Explorer sidebar to inspect or edit code, or
            ask the AI Assistant to scaffold components for you.
          </p>
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px] text-[#8E877E]">
          <span className="rounded border border-[#332F2B] bg-[#1E1C1A] px-2 py-0.5">
            ⌘S Save
          </span>
          <span className="rounded border border-[#332F2B] bg-[#1E1C1A] px-2 py-0.5">
            Tab Indent
          </span>
        </div>
      </div>
    );
  }

  const language = getFileLanguage(activeFile);
  const pathParts = activeFile.split("/");

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#121110]">
      {/* Open File Tabs Bar */}
      <div className="flex h-9 shrink-0 items-end justify-between gap-2 border-b border-[#332F2B] bg-[#0D0C0B] px-1.5 pt-1">
        <div className="flex h-full min-w-0 flex-1 items-end gap-0.5 overflow-x-auto">
          {openFiles.map((file) => {
            const active = file === activeFile;
            const dirty = file in dirtyFiles;
            const name = file.split("/").pop();
            return (
              <div
                key={file}
                className={`group flex h-full max-w-[190px] shrink-0 items-center gap-1.5 rounded-t-md border-x px-2.5 font-mono text-xs transition-colors ${
                  active
                    ? "border-[#332F2B] border-t-2 border-t-[#FA520F] bg-[#121110] text-[#F7F4EE]"
                    : "border-t border-[#332F2B]/60 bg-[#1E1C1A]/60 text-[#8E877E] hover:bg-[#262320] hover:text-[#F7F4EE]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => dispatch(setActiveFile(file))}
                  className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
                >
                  <FileTypeIcon filename={name} className="size-3.5 shrink-0" />
                  <span className="truncate">{name}</span>
                </button>
                {dirty && (
                  <span
                    className="size-1.5 shrink-0 rounded-full bg-[#FFB83E]"
                    title="Unsaved changes"
                  />
                )}
                <button
                  type="button"
                  aria-label={`Close ${name}`}
                  onClick={() => dispatch(closeFileTab(file))}
                  className="flex size-4 shrink-0 items-center justify-center rounded text-[#8E877E] opacity-70 hover:bg-[#2F2B27] hover:text-[#F7F4EE] hover:opacity-100"
                >
                  <X className="size-3" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Editor Controls: Word Wrap, Save, Copy */}
        <div className="mb-1 flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => dispatch(toggleWordWrap())}
            title={
              wordWrap
                ? "Word Wrap ON (click for Horizontal Scrollbar)"
                : "Horizontal Scrollbar ON (click for Word Wrap)"
            }
            className={`inline-flex h-6 items-center gap-1 rounded border px-2 font-mono text-[11px] transition-colors ${
              wordWrap
                ? "border-[#FA520F]/50 bg-[#2E1912] text-[#FFB899]"
                : "border-[#332F2B] bg-[#1E1C1A] text-[#C4BEB5] hover:bg-[#262320]"
            }`}
          >
            <WrapText className="size-3" />
            <span className="hidden sm:inline">
              {wordWrap ? "Wrap" : "Scroll"}
            </span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={!isDirty || saveFile.isPending}
            title="Save file (Ctrl/Cmd+S)"
            className={`inline-flex h-6 items-center gap-1 rounded border px-2 font-mono text-[11px] transition-colors ${
              isDirty
                ? "border-[#FA520F]/60 bg-[#C93B04] text-white hover:bg-[#FA520F]"
                : "border-[#332F2B] bg-[#1E1C1A] text-[#5E5850]"
            }`}
          >
            {saveFile.isPending ? (
              <Loader2 className="size-3 animate-spin" />
            ) : (
              <Save className="size-3" />
            )}
            <span className="hidden sm:inline">Save</span>
          </button>

          <button
            type="button"
            onClick={() => copyToClipboard(currentContent)}
            title="Copy file content"
            className="inline-flex h-6 items-center gap-1 rounded border border-[#332F2B] bg-[#1E1C1A] px-2 font-mono text-[11px] text-[#C4BEB5] hover:bg-[#262320] hover:text-[#F7F4EE]"
          >
            {isCopied ? (
              <Check className="size-3 text-[#34B87A]" />
            ) : (
              <Copy className="size-3" />
            )}
          </button>
        </div>
      </div>

      {/* Breadcrumb Bar */}
      <div className="flex h-7 shrink-0 items-center justify-between border-b border-[#332F2B] bg-[#171614]/80 px-3 font-mono text-[11px] text-[#8E877E]">
        <div className="flex min-w-0 items-center gap-1 truncate">
          {pathParts.map((part, idx) => (
            <span key={idx} className="flex items-center gap-1">
              {idx > 0 && <span className="text-[#5E5850]">›</span>}
              <span
                className={
                  idx === pathParts.length - 1 ? "text-[#FFB83E]" : "text-[#8E877E]"
                }
              >
                {part}
              </span>
            </span>
          ))}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[#C4BEB5]">
            <Code2 className="size-3 text-[#FA520F]" />
            {language.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Code Canvas */}
      <div className="relative flex flex-1 overflow-hidden bg-[#121110]">
        {isLoading ? (
          <div className="flex flex-1 items-center justify-center gap-2 text-xs text-[#C4BEB5]">
            <Loader2 className="size-4 animate-spin text-[#FA520F]" />
            <span>Loading {activeFile}…</span>
          </div>
        ) : isError ? (
          <div className="p-6 text-xs text-[#FDA29B]">
            Could not read file contents from the sandbox pod.
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 overflow-hidden">
            {/* Recessed Line Gutter */}
            <div
              ref={gutterRef}
              aria-hidden="true"
              className="w-12 shrink-0 overflow-hidden border-r border-[#332F2B] bg-[#0D0C0B] py-3 pr-2.5 text-right font-mono text-[13px] leading-6 text-[#5E5850] select-none tabular-nums"
            >
              {lines.map((_, idx) => {
                const lineNum = idx + 1;
                const isCurr = lineNum === cursorPos.line;
                return (
                  <div
                    key={lineNum}
                    className={
                      isCurr ? "font-semibold text-[#FFB83E]" : undefined
                    }
                  >
                    {lineNum}
                  </div>
                );
              })}
            </div>

            {/* Editable Textarea with Toggleable Word Wrap vs Horizontal Scrollbar */}
            <textarea
              ref={editorRef}
              value={currentContent}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              onScroll={handleScroll}
              onClick={(e) => updateCursorFromEl(e.currentTarget)}
              onKeyUp={(e) => updateCursorFromEl(e.currentTarget)}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              wrap={wordWrap ? "soft" : "off"}
              aria-label={`Code editor for ${activeFile}`}
              className={`h-full flex-1 resize-none border-0 bg-[#121110] p-3 font-mono text-[13px] leading-6 text-[#F7F4EE] caret-[#FA520F] selection:bg-[#FA520F]/30 focus:outline-none ${
                wordWrap
                  ? "overflow-y-auto overflow-x-hidden whitespace-pre-wrap break-words"
                  : "overflow-auto whitespace-pre"
              }`}
            />
          </div>
        )}
      </div>
    </div>
  );
}
