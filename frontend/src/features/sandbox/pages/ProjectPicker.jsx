import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FolderPlus,
  Loader2,
  MoreVertical,
  Pencil,
  Play,
  Plus,
  Share2,
  Square,
  Terminal,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  useCreateProject,
  useDeleteProject,
  useOpenProject,
  useProjects,
  useSandboxStatus,
  useStartSandbox,
  useStopSandbox,
  useUpdateProject,
} from "../hooks/useProjects";
import { sandboxApi } from "../api/sandbox.api";
import { filesApi } from "../../files/api/files.api";

const PAGE_SIZE = 9;

function formatRelativeTime(dateStr) {
  if (!dateStr) return "just now";
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000));
  if (diffSec < 60) return "just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function ProjectCard({
  project,
  filterStatus,
  onOpenIde,
  isOpening,
  onRename,
  onDelete,
  onShare,
}) {
  const hasSandboxId = Boolean(project.sandboxId);
  const { data: sandboxState } = useSandboxStatus(project._id, {
    enabled: hasSandboxId,
    refetchInterval: hasSandboxId ? 10000 : false,
  });

  const startMutation = useStartSandbox();
  const stopMutation = useStopSandbox();
  const [downloading, setDownloading] = useState(false);

  const isRunning = Boolean(sandboxState?.running ?? project.sandboxId);
  const isBooting = isRunning && sandboxState && !sandboxState.ready && sandboxState.phase !== "Running";

  if (filterStatus === "running" && !isRunning) return null;
  if (filterStatus === "stopped" && isRunning) return null;

  const previewUrl = project.sandboxId
    ? `http://${project.sandboxId}.preview.localhost`
    : "";

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const started = await sandboxApi.startSandbox(project._id);
      await filesApi.downloadProjectZip(
        started.sandboxId,
        project.title,
        started.agentToken
      );
      toast.success("Downloaded project ZIP");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Could not download ZIP");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <article className="flex min-h-[250px] flex-col justify-between gap-5 rounded-xl border border-[#332F2B] bg-[#1E1C1A] p-5 transition-colors hover:border-[#FA520F]/45">
      <div className="flex flex-col gap-3.5">
        <header className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={`flex size-10 shrink-0 items-center justify-center rounded-md border border-[#332F2B] bg-[#262320] ${
                isRunning ? "text-[#FA520F]" : "text-[#8E877E]"
              }`}
            >
              <Code2 className="size-5" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold text-[#F7F4EE]">
                {project.title}
              </h2>
              <p className="text-xs text-[#8E877E]">
                Vite + React • {formatRelativeTime(project.updatedAt || project.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {isBooting ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2C2212] px-2.5 py-0.5 text-xs font-medium text-[#FFD06A]">
                <span className="size-1.5 animate-pulse rounded-full bg-[#FFB83E]" />
                Booting
              </span>
            ) : isRunning ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#13291F] px-2.5 py-0.5 text-xs font-medium text-[#6EE7B7]">
                <span className="size-1.5 rounded-full bg-[#34B87A]" />
                Running
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#332F2B] bg-[#262320] px-2.5 py-0.5 text-xs font-medium text-[#C4BEB5]">
                <span className="size-1.5 rounded-full bg-[#8E877E]" />
                Stopped
              </span>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label={`Project options for ${project.title}`}
                  className="flex size-7 items-center justify-center rounded-md text-[#8E877E] transition-colors hover:bg-[#262320] hover:text-[#F7F4EE]"
                >
                  <MoreVertical className="size-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-48 border-[#47423C] bg-[#1E1C1A] text-[#F7F4EE]"
              >
                <DropdownMenuItem
                  onClick={() => onRename(project)}
                  className="cursor-pointer focus:bg-[#2F2B27]"
                >
                  <Pencil className="mr-2 size-3.5 text-[#FFB83E]" />
                  Rename Project
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onShare(project)}
                  className="cursor-pointer focus:bg-[#2F2B27]"
                >
                  <Share2 className="mr-2 size-3.5 text-[#FA520F]" />
                  Share Project
                </DropdownMenuItem>
                <DropdownMenuItem
                  disabled={downloading}
                  onClick={handleDownload}
                  className="cursor-pointer focus:bg-[#2F2B27]"
                >
                  <Download className="mr-2 size-3.5 text-[#34B87A]" />
                  {downloading ? "Exporting ZIP…" : "Download ZIP"}
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-[#332F2B]" />
                <DropdownMenuItem
                  onClick={() => onDelete(project)}
                  className="cursor-pointer text-[#FDA29B] focus:bg-[#2D1514] focus:text-[#FDA29B]"
                >
                  <Trash2 className="mr-2 size-3.5" />
                  Delete Project
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <div className="flex items-center justify-between rounded-md border border-[#332F2B] bg-[#0D0C0B] px-3 py-2 font-mono text-xs text-[#8E877E]">
          <span className="truncate">
            {isRunning && project.sandboxId
              ? `${project.sandboxId.slice(0, 12)}.preview.localhost`
              : "Pod hibernated — ready on launch"}
          </span>
          <span className="ml-2 shrink-0 text-[#C4BEB5]">K8s Pod</span>
        </div>
      </div>

      <footer className="flex items-center gap-2 border-t border-[#332F2B] pt-4">
        <Button
          type="button"
          disabled={isOpening}
          onClick={() => onOpenIde(project)}
          className="h-9 flex-1 rounded-md bg-[#C93B04] text-xs font-medium text-white hover:bg-[#FA520F]"
        >
          {isOpening ? (
            <>
              <Loader2 className="size-3.5 animate-spin" />
              <span>Booting…</span>
            </>
          ) : (
            <>
              <Terminal className="size-3.5" />
              <span>Open IDE</span>
            </>
          )}
        </Button>

        {isRunning && previewUrl ? (
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-9 rounded-md border-[#332F2B] bg-[#13291F] px-3 text-xs text-[#6EE7B7] hover:bg-[#19382a] hover:text-[#6EE7B7]"
          >
            <a href={previewUrl} target="_blank" rel="noreferrer">
              <ExternalLink className="size-3.5" />
              <span>Live</span>
            </a>
          </Button>
        ) : (
          <Button
            type="button"
            disabled
            variant="outline"
            size="sm"
            className="h-9 rounded-md border-[#332F2B] bg-[#262320] px-3 text-xs text-[#5E5850] opacity-50"
          >
            <ExternalLink className="size-3.5" />
            <span>Live</span>
          </Button>
        )}

        {isRunning ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={stopMutation.isPending}
            onClick={() => stopMutation.mutate(project._id)}
            className="h-9 rounded-md border-[#47423C] bg-[#262320] px-3 text-xs text-[#F7F4EE] hover:bg-[#2F2B27]"
          >
            {stopMutation.isPending ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Square className="size-3.5 text-[#F04438]" />
            )}
            <span>Stop</span>
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={startMutation.isPending}
            onClick={() =>
              startMutation.mutate({
                projectId: project._id,
                projectTitle: project.title,
              })
            }
            className="h-9 rounded-md border-[#47423C] bg-[#262320] px-3 text-xs text-[#F7F4EE] hover:bg-[#2F2B27]"
          >
            {startMutation.isPending ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Play className="size-3.5 text-[#34B87A]" />
            )}
            <span>Start</span>
          </Button>
        )}
      </footer>
    </article>
  );
}

export default function ProjectPicker() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const searchInputRef = useRef(null);

  // Dialog states
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [launchAfterCreate, setLaunchAfterCreate] = useState(true);
  const [renameTarget, setRenameTarget] = useState(null);
  const [renameTitle, setRenameTitle] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [shareTarget, setShareTarget] = useState(null);
  const [copiedKey, setCopiedKey] = useState("");
  const [openingId, setOpeningId] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQ(search);
      setPage(1);
    }, 250);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const { data, isLoading, isError, error } = useProjects({
    page,
    limit: PAGE_SIZE,
    q: debouncedQ,
  });

  const createMutation = useCreateProject();
  const updateMutation = useUpdateProject();
  const deleteMutation = useDeleteProject();
  const openProject = useOpenProject();

  const projects = useMemo(() => data?.projects ?? [], [data?.projects]);
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const runningCount = useMemo(
    () => projects.filter((p) => Boolean(p.sandboxId)).length,
    [projects]
  );

  const handleOpenIde = (project) => {
    setOpeningId(project._id);
    openProject.mutate(
      { projectId: project._id },
      { onSettled: () => setOpeningId(null) }
    );
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) return;

    if (launchAfterCreate) {
      setCreateOpen(false);
      setNewTitle("");
      openProject.mutate({ title });
    } else {
      createMutation.mutate(
        { title },
        {
          onSuccess: () => {
            setCreateOpen(false);
            setNewTitle("");
          },
        }
      );
    }
  };

  const handleRenameSubmit = (e) => {
    e.preventDefault();
    if (!renameTarget || !renameTitle.trim()) return;
    updateMutation.mutate(
      { id: renameTarget._id, title: renameTitle.trim() },
      { onSuccess: () => setRenameTarget(null) }
    );
  };

  const handleCopy = async (key, value) => {
    await navigator.clipboard.writeText(value);
    setCopiedKey(key);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopiedKey(""), 1600);
  };

  return (
    <div className="flex min-h-dvh flex-col bg-[#121110] text-[#F7F4EE]">
      <Navbar
        variant="dashboard"
        searchValue={search}
        onSearchChange={setSearch}
        searchInputRef={searchInputRef}
      />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10">
        {/* Hero Action Bar */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#332F2B] pb-6 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-[#F7F4EE] sm:text-3xl">
              Your Sandboxes
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#13291F] px-3 py-1 text-xs font-medium text-[#6EE7B7] tabular-nums">
              <span className="size-1.5 rounded-full bg-[#34B87A]" />
              {runningCount} Pods Running
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Filter sandboxes"
              className="inline-flex rounded-md border border-[#332F2B] bg-[#0D0C0B] p-1"
            >
              {["all", "running", "stopped"].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilterStatus(f)}
                  className={`rounded-sm px-3 py-1 text-xs font-medium capitalize transition-colors ${
                    filterStatus === f
                      ? "bg-[#262320] text-[#F7F4EE]"
                      : "text-[#8E877E] hover:text-[#F7F4EE]"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            <Button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="h-10 rounded-md bg-[#C93B04] px-4 text-sm font-medium text-white shadow-[0_0_20px_-4px_rgba(250,82,15,0.4)] hover:bg-[#FA520F]"
            >
              <Plus className="size-4" />
              <span>New Project</span>
            </Button>
          </div>
        </div>

        {/* Error state */}
        {isError && (
          <div className="rounded-lg border border-[#F04438]/35 bg-[#2D1514] p-4 text-sm text-[#FDA29B]">
            {error?.response?.data?.message || error?.message || "Failed to load projects."}
          </div>
        )}

        {/* Loading Skeleton Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="flex min-h-[250px] flex-col justify-between rounded-xl border border-[#332F2B] bg-[#1E1C1A] p-5"
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="size-10 rounded-md bg-[#262320]" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-36 bg-[#262320]" />
                    <Skeleton className="h-3 w-24 bg-[#262320]" />
                  </div>
                </div>
                <Skeleton className="h-9 w-full bg-[#0D0C0B]" />
                <div className="flex gap-2">
                  <Skeleton className="h-9 flex-1 bg-[#262320]" />
                  <Skeleton className="h-9 w-20 bg-[#262320]" />
                </div>
              </div>
            ))}
          </div>
        ) : projects.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center gap-6 rounded-2xl border border-dashed border-[#47423C] bg-[#1E1C1A]/60 px-6 py-16 text-center">
            <div className="flex size-14 items-center justify-center rounded-xl border border-[#47423C] bg-[#262320] text-[#FA520F]">
              <FolderPlus className="size-7" />
            </div>
            <div className="max-w-md space-y-2">
              <h2 className="text-xl font-semibold text-[#F7F4EE]">
                {debouncedQ ? "No matching sandboxes" : "Create your first sandbox"}
              </h2>
              <p className="text-sm text-[#C4BEB5]">
                {debouncedQ
                  ? `No projects found matching "${debouncedQ}".`
                  : "Launch an isolated Kubernetes pod with Vite, React, a live terminal, and AI agent assistance."}
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <Button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="h-10 rounded-md bg-[#C93B04] px-5 text-white hover:bg-[#FA520F]"
              >
                <Plus className="size-4" />
                <span>Create New Project</span>
              </Button>
              {["saas-starter", "portfolio-app", "ai-dashboard"].map((preset) => (
                <Button
                  key={preset}
                  type="button"
                  variant="outline"
                  onClick={() => openProject.mutate({ title: preset })}
                  className="h-10 rounded-md border-[#47423C] bg-[#262320] text-xs text-[#C4BEB5] hover:bg-[#2F2B27] hover:text-[#F7F4EE]"
                >
                  <Box className="size-3.5 text-[#FFB83E]" />
                  <span>{preset}</span>
                </Button>
              ))}
            </div>
          </div>
        ) : (
          /* 3-Column Project Grid */
          <section
            aria-label="Sandbox projects"
            className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {projects.map((project) => (
              <ProjectCard
                key={project._id}
                project={project}
                filterStatus={filterStatus}
                onOpenIde={handleOpenIde}
                isOpening={openingId === project._id}
                onRename={(p) => {
                  setRenameTarget(p);
                  setRenameTitle(p.title);
                }}
                onDelete={(p) => setDeleteTarget(p)}
                onShare={(p) => setShareTarget(p)}
              />
            ))}
          </section>
        )}

        {/* Pagination Bar */}
        {total > 0 && (
          <div className="flex flex-col items-center justify-between gap-4 border-t border-[#332F2B] pt-6 sm:flex-row">
            <p className="text-xs text-[#8E877E] tabular-nums">
              Showing{" "}
              <span className="font-medium text-[#F7F4EE]">
                {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)}
              </span>{" "}
              of <span className="font-medium text-[#F7F4EE]">{total}</span>{" "}
              sandboxes
            </p>

            <Pagination className="mx-0 w-auto">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      if (page > 1) setPage((p) => p - 1);
                    }}
                    className={`border border-[#332F2B] bg-[#262320] text-[#C4BEB5] hover:bg-[#2F2B27] hover:text-[#F7F4EE] ${
                      page <= 1 ? "pointer-events-none opacity-45" : ""
                    }`}
                  />
                </PaginationItem>

                {Array.from({ length: totalPages }).map((_, idx) => {
                  const num = idx + 1;
                  const active = num === page;
                  return (
                    <PaginationItem key={num}>
                      <PaginationLink
                        href="#"
                        isActive={active}
                        onClick={(e) => {
                          e.preventDefault();
                          setPage(num);
                        }}
                        className={
                          active
                            ? "border-[#FA520F] bg-[#C93B04] font-mono text-white hover:bg-[#FA520F]"
                            : "border border-[#332F2B] bg-[#262320] font-mono text-[#C4BEB5] hover:bg-[#2F2B27] hover:text-[#F7F4EE]"
                        }
                      >
                        {num}
                      </PaginationLink>
                    </PaginationItem>
                  );
                })}

                <PaginationItem>
                  <PaginationNext
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      if (page < totalPages) setPage((p) => p + 1);
                    }}
                    className={`border border-[#332F2B] bg-[#262320] text-[#C4BEB5] hover:bg-[#2F2B27] hover:text-[#F7F4EE] ${
                      page >= totalPages ? "pointer-events-none opacity-45" : ""
                    }`}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}
      </main>

      <Footer />

      {/* Create Project Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="border-[#47423C] bg-[#1E1C1A] text-[#F7F4EE] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-[#F7F4EE]">
              New Sandbox Project
            </DialogTitle>
            <DialogDescription className="text-xs text-[#C4BEB5]">
              Give your workspace a name to provision an isolated container.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="new-project-name" className="text-xs text-[#C4BEB5]">
                Project Name
              </Label>
              <Input
                id="new-project-name"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="my-fullstack-app"
                maxLength={100}
                autoFocus
                className="h-10 border-[#47423C] bg-[#0D0C0B] text-[#F7F4EE] placeholder-[#5E5850] focus-visible:border-[#FA520F]"
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border border-[#332F2B] bg-[#0D0C0B] px-3 py-2.5">
              <div className="flex flex-col">
                <span className="text-xs font-medium text-[#F7F4EE]">
                  Boot pod &amp; open IDE immediately
                </span>
                <span className="text-[11px] text-[#8E877E]">
                  Starts the Kubernetes container right after creation
                </span>
              </div>
              <input
                type="checkbox"
                checked={launchAfterCreate}
                onChange={(e) => setLaunchAfterCreate(e.target.checked)}
                className="size-4 accent-[#FA520F]"
              />
            </div>

            <DialogFooter className="border-t border-[#332F2B] bg-[#171614]">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
                className="border-[#47423C] bg-[#262320] text-[#F7F4EE] hover:bg-[#2F2B27]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={
                  !newTitle.trim() ||
                  createMutation.isPending ||
                  openProject.isPending
                }
                className="bg-[#C93B04] text-white hover:bg-[#FA520F]"
              >
                {createMutation.isPending || openProject.isPending
                  ? "Creating…"
                  : launchAfterCreate
                  ? "Create & Boot Pod"
                  : "Create Project"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Rename Project Dialog */}
      <Dialog open={Boolean(renameTarget)} onOpenChange={(v) => !v && setRenameTarget(null)}>
        <DialogContent className="border-[#47423C] bg-[#1E1C1A] text-[#F7F4EE] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-[#F7F4EE]">
              Rename Project
            </DialogTitle>
            <DialogDescription className="text-xs text-[#C4BEB5]">
              Update the title of this workspace.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRenameSubmit} className="flex flex-col gap-4">
            <Input
              value={renameTitle}
              onChange={(e) => setRenameTitle(e.target.value)}
              maxLength={100}
              autoFocus
              className="h-10 border-[#47423C] bg-[#0D0C0B] text-[#F7F4EE] focus-visible:border-[#FA520F]"
            />
            <DialogFooter className="border-t border-[#332F2B] bg-[#171614]">
              <Button
                type="button"
                variant="outline"
                onClick={() => setRenameTarget(null)}
                className="border-[#47423C] bg-[#262320] text-[#F7F4EE]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!renameTitle.trim() || updateMutation.isPending}
                className="bg-[#C93B04] text-white hover:bg-[#FA520F]"
              >
                {updateMutation.isPending ? "Saving…" : "Save Name"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Share Project Dialog */}
      <Dialog open={Boolean(shareTarget)} onOpenChange={(v) => !v && setShareTarget(null)}>
        <DialogContent className="border-[#47423C] bg-[#1E1C1A] text-[#F7F4EE] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-[#F7F4EE]">
              Share “{shareTarget?.title}”
            </DialogTitle>
            <DialogDescription className="text-xs text-[#C4BEB5]">
              Copy your workspace URL or live sandbox preview link.
            </DialogDescription>
          </DialogHeader>
          {shareTarget && (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-[#8E877E]">IDE Workspace URL</Label>
                <div className="flex gap-2">
                  <Input
                    readOnly
                    value={`${window.location.origin}/workspace/${shareTarget._id}`}
                    className="h-9 border-[#332F2B] bg-[#0D0C0B] font-mono text-xs text-[#F7F4EE]"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      handleCopy(
                        "ide",
                        `${window.location.origin}/workspace/${shareTarget._id}`
                      )
                    }
                    className="h-9 border-[#47423C] bg-[#262320] text-[#F7F4EE]"
                  >
                    {copiedKey === "ide" ? (
                      <Check className="size-3.5 text-[#34B87A]" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                  </Button>
                </div>
              </div>

              {shareTarget.sandboxId && (
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs text-[#8E877E]">Live Preview URL</Label>
                  <div className="flex gap-2">
                    <Input
                      readOnly
                      value={`http://${shareTarget.sandboxId}.preview.localhost`}
                      className="h-9 border-[#332F2B] bg-[#0D0C0B] font-mono text-xs text-[#6EE7B7]"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        handleCopy(
                          "preview",
                          `http://${shareTarget.sandboxId}.preview.localhost`
                        )
                      }
                      className="h-9 border-[#47423C] bg-[#262320] text-[#F7F4EE]"
                    >
                      {copiedKey === "preview" ? (
                        <Check className="size-3.5 text-[#34B87A]" />
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter className="border-t border-[#332F2B] bg-[#171614]">
            <Button
              type="button"
              onClick={() => {
                const target = shareTarget;
                setShareTarget(null);
                if (target) navigate(`/workspace/${target._id}`);
              }}
              className="bg-[#C93B04] text-white hover:bg-[#FA520F]"
            >
              Open Workspace
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Project Confirmation */}
      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(v) => !v && setDeleteTarget(null)}
      >
        <AlertDialogContent className="border-[#47423C] bg-[#1E1C1A] text-[#F7F4EE]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[#F7F4EE]">
              Delete “{deleteTarget?.title}”?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[#C4BEB5]">
              This stops any active Kubernetes pod and permanently removes the
              project record.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-[#47423C] bg-[#262320] text-[#F7F4EE] hover:bg-[#2F2B27]">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                deleteTarget &&
                deleteMutation.mutate(deleteTarget._id, {
                  onSuccess: () => setDeleteTarget(null),
                })
              }
              className="bg-[#F04438] text-white hover:bg-[#d9382d]"
            >
              Delete Project
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
