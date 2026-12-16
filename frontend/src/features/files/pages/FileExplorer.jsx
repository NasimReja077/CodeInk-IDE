import { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Copy,
  FilePlus,
  FolderPlus,
  Loader2,
  MoreVertical,
  PanelLeftClose,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { openFileTab, toggleLeftSidebar } from "@/app/ui.slice";
import {
  FileTypeIcon,
  FolderTypeIcon,
} from "@/components/common/fileIconsMap";
import { buildFileTree } from "../buildTree";
import {
  useCopyFile,
  useCreateFile,
  useCreateFolder,
  useDeletePath,
  useFileList,
  useFileSearch,
  useRenamePath,
} from "../hooks/useFiles";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

function TreeNode({
  node,
  expanded,
  onToggleFolder,
  activeFile,
  dirtyFiles,
  onSelectFile,
  onNewFileIn,
  onNewFolderIn,
  onRename,
  onDuplicate,
  onDelete,
}) {
  const isFolder = node.type === "folder";
  const isOpen = isFolder && expanded.has(node.path);
  const isActive = !isFolder && activeFile === node.path;
  const isDirty = !isFolder && node.path in dirtyFiles;

  if (isFolder) {
    return (
      <li>
        <div className="group/row flex items-center justify-between gap-1 rounded-sm pr-1 hover:bg-[#2F2B27]">
          <button
            type="button"
            onClick={() => onToggleFolder(node.path)}
            aria-expanded={isOpen}
            className="flex min-w-0 flex-1 items-center gap-1.5 px-1.5 py-1 text-left font-mono text-xs text-[#C4BEB5] hover:text-[#F7F4EE]"
          >
            {isOpen ? (
              <ChevronDown className="size-3.5 shrink-0 text-[#8E877E]" />
            ) : (
              <ChevronRight className="size-3.5 shrink-0 text-[#8E877E]" />
            )}
            <FolderTypeIcon name={node.name} isOpen={isOpen} />
            <span className="truncate">{node.name}</span>
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={`Actions for ${node.name}`}
                className="flex size-5 shrink-0 items-center justify-center rounded text-[#8E877E] opacity-0 transition-opacity group-hover/row:opacity-100 hover:bg-[#262320] hover:text-[#F7F4EE] focus:opacity-100"
              >
                <MoreVertical className="size-3.5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-44 border-[#47423C] bg-[#1E1C1A] text-[#F7F4EE]"
            >
              <DropdownMenuItem
                onClick={() => onNewFileIn(node.path)}
                className="cursor-pointer focus:bg-[#2F2B27]"
              >
                <FilePlus className="mr-2 size-3.5 text-[#FA520F]" />
                New File
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => onNewFolderIn(node.path)}
                className="cursor-pointer focus:bg-[#2F2B27]"
              >
                <FolderPlus className="mr-2 size-3.5 text-[#FFB83E]" />
                New Folder
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  navigator.clipboard.writeText(node.path);
                  toast.success("Copied folder path");
                }}
                className="cursor-pointer focus:bg-[#2F2B27]"
              >
                <Copy className="mr-2 size-3.5 text-[#8E877E]" />
                Copy Path
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => onRename(node)}
                className="cursor-pointer focus:bg-[#2F2B27]"
              >
                <Pencil className="mr-2 size-3.5 text-[#C4BEB5]" />
                Rename
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-[#332F2B]" />
              <DropdownMenuItem
                onClick={() => onDelete(node)}
                className="cursor-pointer text-[#FDA29B] focus:bg-[#2D1514] focus:text-[#FDA29B]"
              >
                <Trash2 className="mr-2 size-3.5" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {isOpen && node.children?.length > 0 && (
          <ul className="mt-0.5 ml-2.5 flex flex-col gap-0.5 border-l border-[#47423C] pl-2.5">
            {node.children.map((child) => (
              <TreeNode
                key={child.path}
                node={child}
                expanded={expanded}
                onToggleFolder={onToggleFolder}
                activeFile={activeFile}
                dirtyFiles={dirtyFiles}
                onSelectFile={onSelectFile}
                onNewFileIn={onNewFileIn}
                onNewFolderIn={onNewFolderIn}
                onRename={onRename}
                onDuplicate={onDuplicate}
                onDelete={onDelete}
              />
            ))}
          </ul>
        )}
      </li>
    );
  }

  return (
    <li className="relative">
      <div
        className={`group/row flex items-center justify-between gap-1 rounded-sm pr-1 transition-colors ${
          isActive
            ? "bg-[#262320] text-[#F7F4EE]"
            : "text-[#C4BEB5] hover:bg-[#2F2B27] hover:text-[#F7F4EE]"
        }`}
      >
        <button
          type="button"
          onClick={() => onSelectFile(node.path)}
          className="flex min-w-0 flex-1 items-center gap-1.5 px-1.5 py-1 text-left font-mono text-xs"
        >
          <FileTypeIcon filename={node.name} />
          <span className="truncate">{node.name}</span>
          {isDirty && (
            <span
              className="ml-auto size-1.5 shrink-0 rounded-full bg-[#FFB83E]"
              title="Unsaved changes"
            />
          )}
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={`Actions for ${node.name}`}
              className={`flex size-5 shrink-0 items-center justify-center rounded text-[#8E877E] transition-opacity hover:bg-[#262320] hover:text-[#F7F4EE] focus:opacity-100 ${
                isActive ? "opacity-100" : "opacity-0 group-hover/row:opacity-100"
              }`}
            >
              <MoreVertical className="size-3.5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-44 border-[#47423C] bg-[#1E1C1A] text-[#F7F4EE]"
          >
            <DropdownMenuItem
              onClick={() => onRename(node)}
              className="cursor-pointer focus:bg-[#2F2B27]"
            >
              <Pencil className="mr-2 size-3.5 text-[#FFB83E]" />
              Rename
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onDuplicate(node)}
              className="cursor-pointer focus:bg-[#2F2B27]"
            >
              <Copy className="mr-2 size-3.5 text-[#FA520F]" />
              Duplicate File
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                navigator.clipboard.writeText(node.path);
                toast.success("Copied file path");
              }}
              className="cursor-pointer focus:bg-[#2F2B27]"
            >
              <Copy className="mr-2 size-3.5 text-[#8E877E]" />
              Copy Path
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-[#332F2B]" />
            <DropdownMenuItem
              onClick={() => onDelete(node)}
              className="cursor-pointer text-[#FDA29B] focus:bg-[#2D1514] focus:text-[#FDA29B]"
            >
              <Trash2 className="mr-2 size-3.5" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </li>
  );
}

export default function FileExplorer({ onCollapse }) {
  const dispatch = useDispatch();
  const sandboxId = useSelector((s) => s.sandbox.id);
  const activeFile = useSelector((s) => s.ui.activeFile);
  const dirtyFiles = useSelector((s) => s.ui.dirtyFiles);

  const [mode, setMode] = useState("files"); // "files" | "search"
  const [searchQuery, setSearchQuery] = useState("");
  const [expanded, setExpanded] = useState(() => new Set(["src", "src/components"]));

  // Modal states
  const [modalMode, setModalMode] = useState(null); // { type: "new-file" | "new-folder" | "rename" | "copy", basePath?, node? }
  const [modalInput, setModalInput] = useState("");
  const [deleteNode, setDeleteNode] = useState(null);

  const { data, isLoading, isFetching, refetch } = useFileList(sandboxId);
  const searchResults = useFileSearch(sandboxId, searchQuery);

  const createFile = useCreateFile();
  const createFolder = useCreateFolder();
  const renamePath = useRenamePath();
  const copyFile = useCopyFile();
  const deletePath = useDeletePath();

  const tree = useMemo(
    () => buildFileTree(data?.files ?? [], data?.folders ?? []),
    [data]
  );

  const toggleFolder = (path) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  };

  const openModal = (config, defaultVal = "") => {
    setModalMode(config);
    setModalInput(defaultVal);
  };

  const handleModalSubmit = (e) => {
    e.preventDefault();
    const val = modalInput.trim().replace(/^\/+/, "");
    if (!val || !modalMode) return;

    if (modalMode.type === "new-file") {
      const target = modalMode.basePath ? `${modalMode.basePath}/${val}` : val;
      createFile.mutate(
        { path: target, content: "" },
        { onSuccess: () => setModalMode(null) }
      );
    } else if (modalMode.type === "new-folder") {
      const target = modalMode.basePath ? `${modalMode.basePath}/${val}` : val;
      createFolder.mutate(target, {
        onSuccess: () => {
          if (modalMode.basePath) {
            setExpanded((prev) => new Set(prev).add(modalMode.basePath));
          }
          setModalMode(null);
        },
      });
    } else if (modalMode.type === "rename") {
      renamePath.mutate(
        { from: modalMode.node.path, to: val },
        { onSuccess: () => setModalMode(null) }
      );
    } else if (modalMode.type === "copy") {
      copyFile.mutate(
        { sourcePath: modalMode.node.path, targetPath: val },
        { onSuccess: () => setModalMode(null) }
      );
    }
  };

  const handleDuplicatePrompt = (node) => {
    const parts = node.path.split("/");
    const filename = parts.pop();
    const dot = filename.lastIndexOf(".");
    const copyName =
      dot > 0
        ? `${filename.slice(0, dot)}.copy${filename.slice(dot)}`
        : `${filename}.copy`;
    const suggested = parts.length ? `${parts.join("/")}/${copyName}` : copyName;
    openModal({ type: "copy", node }, suggested);
  };

  return (
    <aside className="flex h-full flex-col bg-[#171614] text-[#F7F4EE] select-none">
      {/* Header */}
      <div className="flex h-9 shrink-0 items-center justify-between border-b border-[#332F2B] bg-[#1E1C1A] px-2.5">
        <div className="flex items-center gap-1 rounded bg-[#0D0C0B] p-0.5">
          <button
            type="button"
            onClick={() => setMode("files")}
            className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
              mode === "files"
                ? "bg-[#262320] text-[#F7F4EE]"
                : "text-[#8E877E] hover:text-[#F7F4EE]"
            }`}
          >
            Files
          </button>
          <button
            type="button"
            onClick={() => setMode("search")}
            className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
              mode === "search"
                ? "bg-[#262320] text-[#F7F4EE]"
                : "text-[#8E877E] hover:text-[#F7F4EE]"
            }`}
          >
            Search
          </button>
        </div>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            title="New File"
            disabled={!sandboxId}
            onClick={() => openModal({ type: "new-file", basePath: "" }, "")}
            className="flex size-6 items-center justify-center rounded text-[#FA520F] hover:bg-[#262320] disabled:opacity-40"
          >
            <FilePlus className="size-3.5" />
          </button>
          <button
            type="button"
            title="New Folder"
            disabled={!sandboxId}
            onClick={() => openModal({ type: "new-folder", basePath: "" }, "")}
            className="flex size-6 items-center justify-center rounded text-[#FFB83E] hover:bg-[#262320] disabled:opacity-40"
          >
            <FolderPlus className="size-3.5" />
          </button>
          <button
            type="button"
            title="Refresh Files"
            disabled={!sandboxId}
            onClick={() => refetch()}
            className="flex size-6 items-center justify-center rounded text-[#34B87A] hover:bg-[#262320] disabled:opacity-40"
          >
            <RefreshCw
              className={`size-3.5 ${isFetching ? "animate-spin" : ""}`}
            />
          </button>
          <button
            type="button"
            title="Collapse Explorer"
            onClick={() => (onCollapse ? onCollapse() : dispatch(toggleLeftSidebar()))}
            className="flex size-6 items-center justify-center rounded text-[#8E877E] hover:bg-[#262320] hover:text-[#F7F4EE]"
          >
            <PanelLeftClose className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Body */}
      {mode === "files" ? (
        <nav aria-label="Project files" className="flex-1 overflow-y-auto p-2">
          {!sandboxId ? (
            <div className="p-3 text-xs text-[#8E877E]">
              Start the sandbox pod to browse workspace files.
            </div>
          ) : isLoading ? (
            <div className="space-y-2 p-2">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-5 w-full bg-[#262320]" />
              ))}
            </div>
          ) : tree.length === 0 ? (
            <div className="p-3 text-xs text-[#8E877E]">Workspace is empty.</div>
          ) : (
            <ul className="flex flex-col gap-0.5">
              {tree.map((node) => (
                <TreeNode
                  key={node.path}
                  node={node}
                  expanded={expanded}
                  onToggleFolder={toggleFolder}
                  activeFile={activeFile}
                  dirtyFiles={dirtyFiles}
                  onSelectFile={(path) => dispatch(openFileTab(path))}
                  onNewFileIn={(basePath) => {
                    setExpanded((prev) => new Set(prev).add(basePath));
                    openModal({ type: "new-file", basePath }, "");
                  }}
                  onNewFolderIn={(basePath) => {
                    setExpanded((prev) => new Set(prev).add(basePath));
                    openModal({ type: "new-folder", basePath }, "");
                  }}
                  onRename={(n) => openModal({ type: "rename", node: n }, n.path)}
                  onDuplicate={handleDuplicatePrompt}
                  onDelete={(n) => setDeleteNode(n)}
                />
              ))}
            </ul>
          )}
        </nav>
      ) : (
        <div className="flex flex-1 flex-col overflow-hidden p-2">
          <div className="relative mb-2">
            <Search className="pointer-events-none absolute top-2.5 left-2.5 size-3.5 text-[#8E877E]" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search in files (min 2 chars)…"
              className="h-8 border-[#332F2B] bg-[#0D0C0B] pl-8 font-mono text-xs text-[#F7F4EE] placeholder-[#5E5850] focus-visible:border-[#FA520F]"
            />
          </div>

          <div className="flex-1 overflow-y-auto">
            {searchQuery.trim().length < 2 ? (
              <p className="p-2 text-xs text-[#8E877E]">
                Type at least 2 characters to search across project files.
              </p>
            ) : searchResults.isFetching ? (
              <div className="flex items-center gap-2 p-2 text-xs text-[#8E877E]">
                <Loader2 className="size-3.5 animate-spin text-[#FA520F]" />
                Searching…
              </div>
            ) : (searchResults.data?.length ?? 0) === 0 ? (
              <p className="p-2 text-xs text-[#8E877E]">No matches found.</p>
            ) : (
              <ul className="space-y-1">
                {searchResults.data.map((m, idx) => {
                  const cleanPath = String(m.file || "").replace(/^\/+/, "");
                  return (
                    <li key={`${cleanPath}-${m.line}-${idx}`}>
                      <button
                        type="button"
                        onClick={() => dispatch(openFileTab(cleanPath))}
                        className="w-full rounded border border-transparent bg-[#1E1C1A]/60 p-2 text-left transition-colors hover:border-[#47423C] hover:bg-[#262320]"
                      >
                        <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[#FFB83E]">
                          <span className="truncate">{cleanPath}</span>
                          <span className="shrink-0 text-[#8E877E]">:{m.line}</span>
                        </div>
                        <p className="mt-0.5 truncate font-mono text-[11px] text-[#C4BEB5]">
                          {m.text}
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Footer count */}
      {data?.files && (
        <div className="flex h-6 shrink-0 items-center justify-between border-t border-[#332F2B] bg-[#0D0C0B] px-3 font-mono text-[11px] text-[#8E877E]">
          <span>{data.files.length} files</span>
          <span>{data.folders?.length || 0} folders</span>
        </div>
      )}

      {/* Create / Rename / Copy Modal */}
      <Dialog open={Boolean(modalMode)} onOpenChange={(v) => !v && setModalMode(null)}>
        <DialogContent className="border-[#47423C] bg-[#1E1C1A] text-[#F7F4EE] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-[#F7F4EE]">
              {modalMode?.type === "new-file" && "Create New File"}
              {modalMode?.type === "new-folder" && "Create New Folder"}
              {modalMode?.type === "rename" && `Rename ${modalMode?.node?.name}`}
              {modalMode?.type === "copy" && `Duplicate ${modalMode?.node?.name}`}
            </DialogTitle>
            <DialogDescription className="font-mono text-xs text-[#8E877E]">
              {modalMode?.basePath ? `Inside ${modalMode.basePath}/` : "Workspace root"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleModalSubmit} className="flex flex-col gap-4">
            <Input
              value={modalInput}
              onChange={(e) => setModalInput(e.target.value)}
              placeholder={
                modalMode?.type === "new-folder"
                  ? "components/cards"
                  : "src/components/Banner.jsx"
              }
              autoFocus
              className="h-10 border-[#47423C] bg-[#0D0C0B] font-mono text-xs text-[#F7F4EE] focus-visible:border-[#FA520F]"
            />
            <DialogFooter className="border-t border-[#332F2B] bg-[#171614]">
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalMode(null)}
                className="border-[#47423C] bg-[#262320] text-[#F7F4EE]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!modalInput.trim()}
                className="bg-[#C93B04] text-white hover:bg-[#FA520F]"
              >
                Confirm
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete File / Folder Confirmation */}
      <AlertDialog
        open={Boolean(deleteNode)}
        onOpenChange={(v) => !v && setDeleteNode(null)}
      >
        <AlertDialogContent className="border-[#47423C] bg-[#1E1C1A] text-[#F7F4EE]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[#F7F4EE]">
              Delete “{deleteNode?.path}”?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[#C4BEB5]">
              {deleteNode?.type === "folder"
                ? "This deletes the folder and all nested files inside the sandbox."
                : "This permanently removes the file from your sandbox workspace."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-[#47423C] bg-[#262320] text-[#F7F4EE]">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                deleteNode &&
                deletePath.mutate(deleteNode.path, {
                  onSuccess: () => setDeleteNode(null),
                })
              }
              className="bg-[#F04438] text-white hover:bg-[#d9382d]"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </aside>
  );
}
