import { Link } from "react-router-dom";
import { Code2, MessageSquare, Terminal } from "lucide-react";

export default function Footer() {
  return (
    <>
      <div className="sunset-stripe h-1.5 w-full" aria-hidden="true" />
      <footer
        id="footer"
        className="border-t border-[#332F2B] bg-[#0D0C0B] pt-16 pb-8 text-[#F7F4EE]"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="flex flex-col gap-4 lg:col-span-4">
              <div className="flex items-center gap-2.5">
                <div className="flex size-8 items-center justify-center rounded-md border border-[#47423C] bg-[#262320]">
                  <Terminal className="size-4 text-[#FA520F]" />
                </div>
                <span className="text-base font-semibold tracking-tight text-[#F7F4EE]">
                  CodeInk
                </span>
              </div>
              <p className="max-w-xs text-sm text-[#8E877E]">
                Browser-based AI cloud IDE & isolated Kubernetes sandbox platform.
              </p>
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#332F2B] bg-[#13291F] px-3 py-1 font-mono text-xs text-[#6EE7B7]">
                  <span className="size-1.5 rounded-full bg-[#34B87A]" />
                  All Sandbox Clusters Operational
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
              <div className="flex flex-col gap-2.5">
                <h3 className="mb-1 text-[11px] font-semibold tracking-wider text-[#8E877E] uppercase">
                  Product
                </h3>
                <Link to="/projects" className="text-sm text-[#C4BEB5] hover:text-[#F7F4EE]">
                  Cloud IDE
                </Link>
                <a href="#workflow" className="text-sm text-[#C4BEB5] hover:text-[#F7F4EE]">
                  AI Agent
                </a>
                <a href="#architecture" className="text-sm text-[#C4BEB5] hover:text-[#F7F4EE]">
                  Live Preview
                </a>
                <a href="#architecture" className="text-sm text-[#C4BEB5] hover:text-[#F7F4EE]">
                  PTY Terminal
                </a>
                <a href="#api-surface" className="text-sm text-[#C4BEB5] hover:text-[#F7F4EE]">
                  ZIP Export
                </a>
              </div>

              <div className="flex flex-col gap-2.5">
                <h3 className="mb-1 text-[11px] font-semibold tracking-wider text-[#8E877E] uppercase">
                  Workspace
                </h3>
                <Link to="/projects" className="text-sm text-[#C4BEB5] hover:text-[#F7F4EE]">
                  Project Hub
                </Link>
                <a href="#architecture" className="text-sm text-[#C4BEB5] hover:text-[#F7F4EE]">
                  Kubernetes Pods
                </a>
                <a href="#workflow" className="text-sm text-[#C4BEB5] hover:text-[#F7F4EE]">
                  File Sync Agent
                </a>
                <Link to="/signup" className="text-sm text-[#C4BEB5] hover:text-[#F7F4EE]">
                  Quickstart
                </Link>
              </div>

              <div className="flex flex-col gap-2.5">
                <h3 className="mb-1 text-[11px] font-semibold tracking-wider text-[#8E877E] uppercase">
                  Developers
                </h3>
                <a href="#api-surface" className="text-sm text-[#C4BEB5] hover:text-[#F7F4EE]">
                  API Surface
                </a>
                <a href="#workflow" className="text-sm text-[#C4BEB5] hover:text-[#F7F4EE]">
                  Tool Traces
                </a>
                <Link to="/login" className="text-sm text-[#C4BEB5] hover:text-[#F7F4EE]">
                  Sign In
                </Link>
                <Link to="/signup" className="text-sm text-[#C4BEB5] hover:text-[#F7F4EE]">
                  Create Account
                </Link>
              </div>

              <div className="flex flex-col gap-2.5">
                <h3 className="mb-1 text-[11px] font-semibold tracking-wider text-[#8E877E] uppercase">
                  Platform
                </h3>
                <a href="#architecture" className="text-sm text-[#C4BEB5] hover:text-[#F7F4EE]">
                  Security &amp; Isolation
                </a>
                <a href="#workflow" className="text-sm text-[#C4BEB5] hover:text-[#F7F4EE]">
                  Auth Gateway
                </a>
                <a href="#footer" className="text-sm text-[#C4BEB5] hover:text-[#F7F4EE]">
                  Privacy Policy
                </a>
                <a href="#footer" className="text-sm text-[#C4BEB5] hover:text-[#F7F4EE]">
                  Terms
                </a>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-4 border-t border-[#332F2B] pt-6 sm:flex-row">
            <div className="font-mono text-xs text-[#8E877E]">
              © {new Date().getFullYear()} CODEINK AI
            </div>
            <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-[#8E877E]">
              <a href="#footer" className="hover:text-[#F7F4EE]">PRIVACY</a>
              <span>·</span>
              <a href="#footer" className="hover:text-[#F7F4EE]">SECURITY</a>
              <span>·</span>
              <a href="#footer" className="hover:text-[#F7F4EE]">TERMS</a>
              <span>·</span>
              <a href="#footer" className="hover:text-[#F7F4EE]">STATUS</a>
            </div>
            <div className="flex items-center gap-2">
              <a
                href="#architecture"
                aria-label="Code architecture"
                className="flex size-8 items-center justify-center rounded-sm border border-[#332F2B] bg-[#171614] text-[#C4BEB5] transition-colors hover:border-[#47423C] hover:text-[#F7F4EE]"
              >
                <Code2 className="size-4" />
              </a>
              <a
                href="#workflow"
                aria-label="AI workflow"
                className="flex size-8 items-center justify-center rounded-sm border border-[#332F2B] bg-[#171614] text-[#C4BEB5] transition-colors hover:border-[#47423C] hover:text-[#F7F4EE]"
              >
                <MessageSquare className="size-4" />
              </a>
            </div>
          </div>

          <div className="overflow-hidden pt-2 select-none" aria-hidden="true">
            <svg viewBox="0 0 1200 210" className="h-auto w-full" role="img">
              <defs>
                <linearGradient id="codeink-footer-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#FA520F" />
                  <stop offset="50%" stopColor="#FFB83E" />
                  <stop offset="100%" stopColor="#FFD06A" />
                </linearGradient>
              </defs>
              <text
                x="600"
                y="175"
                textAnchor="middle"
                fill="url(#codeink-footer-grad)"
                fontFamily="Inter, sans-serif"
                fontWeight="700"
                fontSize="200"
                letterSpacing="-8"
              >
                CodeInk
              </text>
            </svg>
          </div>
        </div>
      </footer>
    </>
  );
}
