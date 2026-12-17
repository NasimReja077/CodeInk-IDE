import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ChevronDown,
  Command,
  FolderGit2,
  LogOut,
  Search,
  Settings,
  Sparkles,
  Terminal,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuthState, useLogout } from "@/features/auth/hooks/useAuth";

function getInitials(user) {
  const src = user?.username || user?.email || "CI";
  const parts = src.trim().split(/[\s._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return src.slice(0, 2).toUpperCase();
}

export default function Navbar({
  variant = "landing",
  searchValue = "",
  onSearchChange,
  searchInputRef,
}) {
  const { user, isAuth } = useAuthState();
  const { mutate: logout, isPending: loggingOut } = useLogout();
  const navigate = useNavigate();

  if (variant === "dashboard") {
    return (
      <header className="sticky top-0 z-30 border-b border-[#332F2B] bg-[#171614]/95 backdrop-blur-md">
        <div className="h-[2px] w-full sunset-stripe opacity-90" aria-hidden="true" />
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/"
              className="group flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FA520F]"
            >
              <div className="flex size-8 items-center justify-center rounded-md border border-[#47423C] bg-[#262320] transition-colors group-hover:border-[#FA520F]/60">
                <Terminal className="size-4 text-[#FA520F]" />
              </div>
              <span className="font-semibold tracking-tight text-[#F7F4EE]">
                CodeInk
              </span>
            </Link>
            <span className="text-[#5E5850]">/</span>
            <span className="truncate text-sm font-medium text-[#C4BEB5]">
              Workspaces
            </span>
          </div>

          {onSearchChange && (
            <div className="relative hidden max-w-md flex-1 items-center md:flex">
              <Search className="pointer-events-none absolute left-3 size-4 text-[#8E877E]" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchValue}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search sandboxes or press ⌘K..."
                className="h-9 w-full rounded-md border border-[#47423C] bg-[#0D0C0B] pl-9 pr-14 text-sm text-[#F7F4EE] placeholder-[#5E5850] transition-colors focus:border-[#FA520F] focus:ring-2 focus:ring-[#FA520F]/30 focus:outline-none"
              />
              <span className="pointer-events-none absolute right-2.5 inline-flex items-center gap-0.5 rounded border border-[#332F2B] bg-[#262320] px-1.5 py-0.5 font-mono text-[11px] text-[#8E877E]">
                <Command className="size-2.5" />K
              </span>
            </div>
          )}

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="hidden text-xs font-medium text-[#C4BEB5] transition-colors hover:text-[#F7F4EE] sm:inline"
            >
              Home
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-md border border-[#332F2B] bg-[#262320] px-2.5 py-1.5 text-left transition-colors hover:border-[#47423C] hover:bg-[#2F2B27]"
                >
                  <span className="flex size-6 items-center justify-center rounded-full bg-[#FA520F] text-[11px] font-semibold text-white">
                    {getInitials(user)}
                  </span>
                  <span className="hidden max-w-[160px] truncate text-xs font-medium text-[#F7F4EE] sm:inline">
                    {user?.email || user?.username || "Developer"}
                  </span>
                  <ChevronDown className="size-3.5 text-[#8E877E]" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-56 border-[#47423C] bg-[#1E1C1A] text-[#F7F4EE]"
              >
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs font-semibold text-[#F7F4EE]">
                      {user?.username || "Developer"}
                    </span>
                    <span className="truncate font-mono text-[11px] text-[#8E877E]">
                      {user?.email}
                    </span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-[#332F2B]" />
                <DropdownMenuItem
                  onClick={() => navigate("/profile")}
                  className="cursor-pointer focus:bg-[#2F2B27] focus:text-[#F7F4EE]"
                >
                  <User className="mr-2 size-4 text-[#FFB83E]" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => navigate("/settings")}
                  className="cursor-pointer focus:bg-[#2F2B27] focus:text-[#F7F4EE]"
                >
                  <Settings className="mr-2 size-4 text-[#8E877E]" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-[#332F2B]" />
                <DropdownMenuItem
                  onClick={() => navigate("/projects")}
                  className="cursor-pointer focus:bg-[#2F2B27] focus:text-[#F7F4EE]"
                >
                  <FolderGit2 className="mr-2 size-4 text-[#FFB83E]" />
                  Your Sandboxes
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => navigate("/")}
                  className="cursor-pointer focus:bg-[#2F2B27] focus:text-[#F7F4EE]"
                >
                  <Sparkles className="mr-2 size-4 text-[#FA520F]" />
                  Platform Overview
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-[#332F2B]" />
                <DropdownMenuItem
                  disabled={loggingOut}
                  onClick={() => logout()}
                  className="cursor-pointer text-[#FDA29B] focus:bg-[#2D1514] focus:text-[#FDA29B]"
                >
                  <LogOut className="mr-2 size-4" />
                  {loggingOut ? "Signing out..." : "Sign out"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#47423C]/70 bg-[#171614]/85 backdrop-blur-md">
      <div className="h-[2px] w-full sunset-stripe opacity-90" aria-hidden="true" />
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          to="/"
          className="group flex items-center gap-2.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FA520F]"
        >
          <div className="flex size-8 items-center justify-center rounded-md border border-[#FA520F]/50 bg-[#2E1912] transition-colors group-hover:border-[#FA520F]">
            <Terminal className="size-4 text-[#FA520F]" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-base font-semibold tracking-tight text-[#F7F4EE]">
              CodeInk
            </span>
            <span className="hidden rounded border border-[#332F2B] bg-[#262320] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#FFB83E] sm:inline-flex">
              CLOUD IDE
            </span>
          </div>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 rounded-full border border-[#332F2B] bg-[#0D0C0B]/90 p-1 md:flex"
        >
          <a
            href="#workflow"
            className="rounded-full border border-[#47423C]/70 bg-[#1E1C1A] px-3.5 py-1 text-xs font-medium text-[#F7F4EE] transition-colors"
          >
            Product
          </a>
          <a
            href="#architecture"
            className="rounded-full px-3.5 py-1 text-xs font-medium text-[#C4BEB5] transition-colors hover:bg-[#262320]/70 hover:text-[#F7F4EE]"
          >
            Architecture
          </a>
          <a
            href="#api-surface"
            className="rounded-full px-3.5 py-1 text-xs font-medium text-[#C4BEB5] transition-colors hover:bg-[#262320]/70 hover:text-[#F7F4EE]"
          >
            API Surface
          </a>
          <a
            href="#footer"
            className="rounded-full px-3.5 py-1 text-xs font-medium text-[#C4BEB5] transition-colors hover:bg-[#262320]/70 hover:text-[#F7F4EE]"
          >
            Developers
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          <span className="hidden items-center gap-1.5 rounded-full border border-[#34B87A]/30 bg-[#13291F]/80 px-2.5 py-1 font-mono text-[11px] text-[#6EE7B7] lg:inline-flex">
            <span className="size-1.5 rounded-full bg-[#34B87A]" />
            99.98% Uptime
          </span>
          {isAuth ? (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate("/profile")}
                className="h-9 rounded-md border-[#47423C] bg-[#262320] text-[#F7F4EE] hover:bg-[#2F2B27]"
              >
                <User className="size-3.5 text-[#FFB83E]" />
                <span>Profile</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate("/settings")}
                className="h-9 rounded-md border-[#47423C] bg-[#262320] text-[#F7F4EE] hover:bg-[#2F2B27]"
              >
                <Settings className="size-3.5 text-[#8E877E]" />
                <span>Settings</span>
              </Button>
              <Button
                size="sm"
                onClick={() => navigate("/projects")}
                className="h-9 rounded-md border border-[#FA520F]/50 bg-[#C93B04] px-3.5 text-white shadow-[0_0_20px_-4px_rgba(250,82,15,0.45)] hover:bg-[#FA520F]"
              >
                <span>Open Sandboxes</span>
                <ArrowRight className="size-3.5" />
              </Button>
            </>
          ) : (
            <>
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="h-9 rounded-md border border-[#332F2B] px-3.5 text-[#C4BEB5] hover:border-[#47423C] hover:bg-[#262320] hover:text-[#F7F4EE]"
              >
                <Link to="/login">Sign in</Link>
              </Button>
              <Button
                asChild
                size="sm"
                className="h-9 rounded-md border border-[#FA520F]/50 bg-[#C93B04] px-3.5 text-white shadow-[0_0_20px_-4px_rgba(250,82,15,0.45)] hover:bg-[#FA520F]"
              >
                <Link to="/signup">
                  <span>Start Building</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
