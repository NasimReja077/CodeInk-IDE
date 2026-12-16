import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Bot,
  Box,
  CheckCircle2,
  FolderOpen,
  LayoutGrid,
  RefreshCw,
  Rocket,
  Sparkles,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useAuthState } from "@/features/auth/hooks/useAuth";

const STORY_SNIPPETS = {
  invoke: {
    label: "POST /invoke",
    code: `{
  "sandboxId": "proj_84a2f9",
  "message": "Wire OTP verification with 60s resend timer",
  "tools": ["readFiles", "editFile", "checkProject"],
  "stream": true
}`,
  },
  start: {
    label: "POST /start",
    code: `{
  "projectId": "67f9a3e209b1c80012a4b841",
  "podStatus": "Running",
  "previewUrl": "http://84a2f9.preview.localhost",
  "bootTimeMs": 1420
}`,
  },
  update: {
    label: "PATCH /update-files",
    code: `{
  "updates": [
    {
      "file": "src/features/auth/pages/VerifyOTPPage.jsx",
      "content": "// Synced directly to sandbox volume"
    }
  ],
  "hmrUpdateMs": 42
}`,
  },
};

export default function LandingPage() {
  const [storyTab, setStoryTab] = useState("invoke");
  const { isAuth } = useAuthState();

  return (
    <div className="flex min-h-dvh flex-col bg-[#121110] text-[#F7F4EE]">
      <Navbar variant="landing" />

      <main className="flex-1">
        {/* Atmospheric Hero Section */}
        <section className="hero-sunset-glow relative border-b border-[#332F2B] pt-14 pb-16 sm:pt-20 sm:pb-24">
          <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 sm:px-6">
            <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
              <div className="flex flex-col gap-5 lg:col-span-8">
                <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#FFB83E]/30 bg-[#2C2212]/90 px-3 py-1">
                  <span className="size-1.5 rounded-full bg-[#FFB83E]" />
                  <span className="text-[11px] font-semibold tracking-wider text-[#FFD06A] uppercase">
                    Kubernetes Sandboxes • AI Agent Orchestration
                  </span>
                </div>

                <h1 className="font-heading text-5xl leading-[1.03] tracking-[-0.03em] text-[#F7F4EE] sm:text-7xl">
                  Prompt to running sandbox.{" "}
                  <span className="italic text-[#FFB83E]">In seconds.</span>
                </h1>

                <p className="max-w-2xl text-base leading-relaxed text-[#C4BEB5] sm:text-lg">
                  Write, edit, install packages, and preview full-stack
                  applications inside isolated Kubernetes pods powered by an
                  autonomous coding agent and real-time file sync.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Button
                    asChild
                    className="h-10 rounded-md border border-[#FA520F]/50 bg-[#C93B04] px-5 text-white shadow-[0_0_24px_-4px_rgba(250,82,15,0.5)] hover:bg-[#FA520F]"
                  >
                    <Link to={isAuth ? "/projects" : "/signup"}>
                      <Rocket className="size-4" />
                      <span>Launch Workspace</span>
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="h-10 rounded-md border-[#47423C] bg-[#262320] px-5 text-[#F7F4EE] hover:bg-[#2F2B27] hover:text-[#F7F4EE]"
                  >
                    <Link to={isAuth ? "/projects" : "/login"}>
                      <LayoutGrid className="size-4 text-[#C4BEB5]" />
                      <span>Open Dashboard</span>
                    </Link>
                  </Button>
                </div>
              </div>

              {/* Warm Pool Telemetry Card */}
              <div className="flex flex-col gap-3 rounded-xl border border-[#47423C] bg-[#1E1C1A]/90 p-5 backdrop-blur lg:col-span-4">
                <div className="flex items-center justify-between border-b border-[#332F2B] pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-[#34B87A]" />
                    <span className="text-[11px] font-semibold tracking-wider text-[#F7F4EE] uppercase">
                      Warm Pool Telemetry
                    </span>
                  </div>
                  <span className="font-mono text-xs text-[#FFB83E]">
                    k8s-cluster
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-0.5 rounded-md border border-[#332F2B] bg-[#0D0C0B] p-2.5">
                    <span className="text-[10px] font-semibold text-[#8E877E] uppercase">
                      Cold Boot
                    </span>
                    <span className="font-mono text-base font-semibold text-[#6EE7B7] tabular-nums">
                      ~1.4s
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5 rounded-md border border-[#332F2B] bg-[#0D0C0B] p-2.5">
                    <span className="text-[10px] font-semibold text-[#8E877E] uppercase">
                      HMR Sync
                    </span>
                    <span className="font-mono text-base font-semibold text-[#FFB83E] tabular-nums">
                      18ms
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5 rounded-md border border-[#332F2B] bg-[#0D0C0B] p-2.5">
                    <span className="text-[10px] font-semibold text-[#8E877E] uppercase">
                      Isolation
                    </span>
                    <span className="font-mono text-xs text-[#F7F4EE]">
                      K8s Pods
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5 rounded-md border border-[#332F2B] bg-[#0D0C0B] p-2.5">
                    <span className="text-[10px] font-semibold text-[#8E877E] uppercase">
                      Runtime
                    </span>
                    <span className="font-mono text-xs text-[#F7F4EE]">
                      Node 22 LTS
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Embedded 4-Pane IDE Showcase */}
            <div className="overflow-hidden rounded-xl border border-[#47423C] bg-[#171614] ring-1 ring-[#FA520F]/20 shadow-[0_24px_64px_-16px_rgba(250,82,15,0.22)]">
              <div className="flex h-12 items-center justify-between gap-4 border-b border-[#47423C] bg-[#1E1C1A]/80 px-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-[#F04438]/75" />
                    <span className="size-2.5 rounded-full bg-[#FFB83E]/75" />
                    <span className="size-2.5 rounded-full bg-[#34B87A]/75" />
                  </div>
                  <div className="flex min-w-0 items-center gap-1.5">
                    <Zap className="size-3.5 shrink-0 text-[#FA520F]" />
                    <span className="truncate font-mono text-xs font-medium text-[#F7F4EE]">
                      acme-saas-starter
                    </span>
                  </div>
                  <span className="hidden items-center gap-1.5 rounded-full border border-[#34B87A]/35 bg-[#13291F] px-2.5 py-0.5 text-xs font-medium text-[#6EE7B7] sm:inline-flex">
                    <span className="size-1.5 rounded-full bg-[#34B87A]" />
                    Pod #84a2 Running
                  </span>
                </div>

                <div className="hidden items-center rounded-md border border-[#332F2B] bg-[#0D0C0B] p-0.5 text-[11px] font-medium md:flex">
                  <span className="rounded px-2.5 py-0.5 text-[#8E877E]">Code</span>
                  <span className="rounded border border-[#47423C] bg-[#262320] px-2.5 py-0.5 text-[#F7F4EE]">
                    Split
                  </span>
                  <span className="rounded px-2.5 py-0.5 text-[#8E877E]">Preview</span>
                </div>

                <div className="hidden items-center gap-2 font-mono text-xs sm:flex">
                  <span className="rounded border border-[#47423C] bg-[#262320] px-2.5 py-1 text-[#C4BEB5]">
                    Run Check
                  </span>
                  <span className="rounded border border-[#FA520F]/50 bg-[#C93B04] px-2.5 py-1 text-white">
                    Download ZIP
                  </span>
                </div>
              </div>

              <div className="grid min-h-[380px] grid-cols-1 lg:grid-cols-12">
                {/* Mock Explorer */}
                <div className="flex flex-col border-b border-[#332F2B] bg-[#171614] lg:col-span-3 lg:border-r lg:border-b-0">
                  <div className="flex h-9 items-center justify-between border-b border-[#332F2B] bg-[#1E1C1A]/50 px-3">
                    <span className="text-[11px] font-semibold tracking-wider text-[#C4BEB5] uppercase">
                      Explorer
                    </span>
                    <FolderOpen className="size-3.5 text-[#FFB83E]" />
                  </div>
                  <div className="flex flex-col gap-1 p-2.5 font-mono text-xs">
                    <div className="flex items-center gap-2 px-1.5 py-1 text-[#F7F4EE]">
                      <span className="text-[#8E877E]">▾</span>
                      <span className="text-[#FFB83E]">src/features/auth</span>
                    </div>
                    <div className="ml-3 flex flex-col gap-1 border-l border-[#47423C] pl-3">
                      <div className="rounded border border-[#47423C] bg-[#262320] px-2 py-1 text-[#F7F4EE]">
                        VerifyOTPPage.jsx
                      </div>
                      <div className="px-2 py-1 text-[#C4BEB5]">auth.api.js</div>
                    </div>
                    <div className="mt-1 px-2 py-1 text-[#C4BEB5]">
                      ▸ src/features/sandbox
                    </div>
                    <div className="px-2 py-1 text-[#C4BEB5]">package.json</div>
                    <div className="px-2 py-1 text-[#8E877E]">vite.config.js</div>
                  </div>
                </div>

                {/* Mock Editor */}
                <div className="flex flex-col border-b border-[#332F2B] bg-[#121110] lg:col-span-5 lg:border-r lg:border-b-0">
                  <div className="flex h-9 items-end justify-between border-b border-[#332F2B] bg-[#0D0C0B] px-2 pt-1">
                    <div className="flex h-full items-end gap-1">
                      <div className="flex h-full items-center rounded-t-md border-x border-t-2 border-[#332F2B] border-t-[#FA520F] bg-[#121110] px-3 font-mono text-xs text-[#F7F4EE]">
                        VerifyOTPPage.jsx
                      </div>
                      <div className="flex h-full items-center gap-1.5 rounded-t-md border-x border-t border-[#332F2B]/60 bg-[#1E1C1A]/60 px-3 font-mono text-xs text-[#C4BEB5]">
                        auth.api.js
                        <span className="size-1.5 rounded-full bg-[#FFB83E]" />
                      </div>
                    </div>
                    <span className="mb-1 rounded border border-[#332F2B] bg-[#262320] px-1.5 py-0.5 font-mono text-[10px] text-[#C4BEB5]">
                      JSX
                    </span>
                  </div>

                  <div className="flex flex-1 overflow-x-auto font-mono text-xs leading-6">
                    <div className="w-10 shrink-0 border-r border-[#332F2B] bg-[#0D0C0B] py-3 pr-2 text-right text-[#5E5850] select-none tabular-nums">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                        <div
                          key={n}
                          className={n === 8 ? "font-medium text-[#FFB83E]" : ""}
                        >
                          {n}
                        </div>
                      ))}
                    </div>
                    <div className="flex-1 py-3 text-[#F7F4EE]">
                      <div className="px-3 whitespace-pre">
                        <span className="text-[#FF7A45]">import</span> {"{ "}
                        <span className="text-[#FFB83E]">useState</span>
                        {" } "}
                        <span className="text-[#FF7A45]">from</span>{" "}
                        <span className="text-[#FFD06A]">&quot;react&quot;</span>;
                      </div>
                      <div className="px-3 whitespace-pre">
                        <span className="text-[#FF7A45]">import</span> {"{ "}
                        <span className="text-[#FFB83E]">verifyOTP</span>
                        {" } "}
                        <span className="text-[#FF7A45]">from</span>{" "}
                        <span className="text-[#FFD06A]">
                          &quot;../api/auth.api&quot;
                        </span>
                        ;
                      </div>
                      <div className="px-3">&nbsp;</div>
                      <div className="px-3 whitespace-pre">
                        <span className="text-[#FF7A45]">export function</span>{" "}
                        <span className="text-[#FFB83E]">VerifyOTPPage</span>() {"{"}
                      </div>
                      <div className="px-3 whitespace-pre">
                        {"  "}
                        <span className="text-[#FF7A45]">const</span> [code, setCode] ={" "}
                        <span className="text-[#FFB83E]">useState</span>(
                        <span className="text-[#FFD06A]">&quot;&quot;</span>);
                      </div>
                      <div className="px-3 text-[#736C64]">
                        {"  "}// Auto-submits on 6th digit
                      </div>
                      <div className="px-3 whitespace-pre">
                        {"  "}
                        <span className="text-[#FF7A45]">const</span> handleVerify ={" "}
                        <span className="text-[#FF7A45]">async</span> (otp) =&gt; {"{"}
                      </div>
                      <div className="border-l-2 border-[#FA520F] bg-[#1E1C1A]/80 px-3 whitespace-pre">
                        {"    "}
                        <span className="text-[#FF7A45]">await</span>{" "}
                        <span className="text-[#FFB83E]">verifyOTP</span>({"{"} otp{" "}
                        {"}"});
                      </div>
                      <div className="px-3">{"  }"};</div>
                      <div className="px-3">{"}"}</div>
                    </div>
                  </div>
                </div>

                {/* Mock AI Trace + Live Preview */}
                <div className="flex flex-col justify-between bg-[#171614] lg:col-span-4">
                  <div className="flex h-9 items-center justify-between border-b border-[#332F2B] bg-[#1E1C1A]/50 px-3">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="size-3.5 text-[#FFB83E]" />
                      <span className="text-[11px] font-semibold tracking-wider text-[#F7F4EE] uppercase">
                        AI Agent Trace
                      </span>
                    </div>
                    <span className="rounded-full border border-[#34B87A]/35 bg-[#13291F] px-2 py-0.5 font-mono text-[11px] text-[#6EE7B7]">
                      1.4s
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between gap-4 p-4">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between rounded-md border border-[#47423C] bg-[#1E1C1A] px-3 py-2 font-mono text-xs">
                        <span className="flex items-center gap-2 text-[#F7F4EE]">
                          <CheckCircle2 className="size-3.5 text-[#34B87A]" />
                          editFile
                        </span>
                        <span className="text-[#FFB83E]">VerifyOTPPage.jsx</span>
                      </div>
                      <div className="flex items-center justify-between rounded-md border border-[#47423C] bg-[#1E1C1A] px-3 py-2 font-mono text-xs">
                        <span className="flex items-center gap-2 text-[#F7F4EE]">
                          <CheckCircle2 className="size-3.5 text-[#34B87A]" />
                          checkProject
                        </span>
                        <span className="text-[#6EE7B7]">0 errors</span>
                      </div>
                    </div>

                    <div className="overflow-hidden rounded-lg border border-[#FA520F]/40 bg-[#0D0C0B]">
                      <div className="flex h-7 items-center justify-between border-b border-[#332F2B] bg-[#1E1C1A] px-2.5 font-mono text-[11px]">
                        <span className="flex items-center gap-1.5 text-[#C4BEB5]">
                          <span className="size-1.5 rounded-full bg-[#34B87A]" />
                          84a2.preview.localhost
                        </span>
                        <span className="text-[#FFB83E]">:5173</span>
                      </div>
                      <div className="flex flex-col gap-1 p-2.5 font-mono text-[11px]">
                        <div className="text-[#6EE7B7]">
                          VITE ready in 184 ms
                        </div>
                        <div className="text-[#8E877E]">
                          HMR connected •{" "}
                          <span className="text-[#F7F4EE]">VerifyOTPPage.jsx</span>{" "}
                          synced
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2-Column Code-Story Walkthrough */}
        <section
          id="workflow"
          className="border-b border-[#332F2B] bg-[#171614] py-16 sm:py-20"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
            <div className="flex flex-col gap-6 lg:col-span-5">
              <div className="flex flex-col gap-3">
                <h2 className="font-heading text-4xl leading-[1.08] tracking-tight text-[#F7F4EE] sm:text-5xl">
                  From prompt to live Kubernetes pod.
                </h2>
                <p className="text-base text-[#C4BEB5]">
                  Every project runs in a dedicated container with an agent
                  sidecar, PTY terminal, and Redis-routed preview URL.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                {[
                  {
                    num: "01",
                    color: "text-[#FA520F]",
                    title: "Spin up Pod",
                    desc: "POST /start schedules an isolated sandbox pod and mounts your workspace.",
                  },
                  {
                    num: "02",
                    color: "text-[#FFB83E]",
                    title: "AI Agent Tools",
                    desc: "Stream tool calls via POST /invoke to read, edit, install packages, and verify builds.",
                  },
                  {
                    num: "03",
                    color: "text-[#34B87A]",
                    title: "Live Preview & ZIP Export",
                    desc: "Inspect responsive viewports in real time and export clean source via GET /download.",
                  },
                ].map((item) => (
                  <div
                    key={item.num}
                    className="flex items-start gap-3.5 rounded-lg border border-[#332F2B] bg-[#1E1C1A] p-4"
                  >
                    <span className={`font-mono text-sm font-semibold ${item.color}`}>
                      {item.num}
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-[#F7F4EE]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#C4BEB5]">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#47423C] bg-[#1E1C1A] lg:col-span-7">
              <div className="flex h-11 items-center justify-between border-b border-[#332F2B] bg-[#262320] px-3">
                <div className="flex items-center gap-1.5 overflow-x-auto">
                  {Object.entries(STORY_SNIPPETS).map(([key, item]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setStoryTab(key)}
                      className={`shrink-0 rounded px-2.5 py-1 font-mono text-xs transition-colors ${
                        storyTab === key
                          ? "bg-[#0D0C0B] text-[#F7F4EE]"
                          : "text-[#8E877E] hover:text-[#F7F4EE]"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                <span className="font-mono text-xs text-[#8E877E]">JSON</span>
              </div>
              <pre className="overflow-x-auto bg-[#0D0C0B] p-6 font-mono text-xs leading-relaxed text-[#FFD06A] sm:text-sm">
                <code>{STORY_SNIPPETS[storyTab].code}</code>
              </pre>
            </div>
          </div>
        </section>

        {/* 3-Column Architecture Bento Grid */}
        <section id="architecture" className="border-b border-[#332F2B] py-16 sm:py-20">
          <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 sm:px-6">
            <div className="flex max-w-2xl flex-col gap-2">
              <h2 className="font-heading text-4xl tracking-tight text-[#F7F4EE] sm:text-5xl">
                Built for full-stack velocity.
              </h2>
              <p className="text-base text-[#C4BEB5]">
                Three microservices—Auth, Sandbox Orchestrator, and AI
                Agent—working in lockstep.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {[
                {
                  icon: Box,
                  iconColor: "text-[#FA520F]",
                  title: "Isolated K8s Pods",
                  endpoints: "/start • /stop • /sandbox",
                  body: "Per-project Kubernetes pods with rate-limited provisioning, Redis proxy routing, and instant health telemetry.",
                },
                {
                  icon: RefreshCw,
                  iconColor: "text-[#FFB83E]",
                  title: "Real-Time File Sync",
                  endpoints: "/list-files • /edit-file • /dev-logs",
                  body: "Bidirectional sync-agent streams file updates, npm package installs, and Vite dev logs straight to your browser IDE.",
                },
                {
                  icon: Bot,
                  iconColor: "text-[#34B87A]",
                  title: "Autonomous Agent Loop",
                  endpoints: "/invoke • live tool traces",
                  body: "Every agent action—reading files, installing packages, or checking builds—renders as an inspectable trace step.",
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <article
                    key={card.title}
                    className="flex flex-col gap-4 rounded-xl border border-[#332F2B] bg-[#1E1C1A] p-6 transition-colors hover:border-[#47423C]"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center rounded-md border border-[#332F2B] bg-[#262320]">
                        <Icon className={`size-5 ${card.iconColor}`} />
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-[#F7F4EE]">
                          {card.title}
                        </h3>
                        <p className="font-mono text-xs text-[#8E877E]">
                          {card.endpoints}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm leading-relaxed text-[#C4BEB5]">
                      {card.body}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Closing Editorial CTA Card */}
        <section id="api-surface" className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex flex-col justify-between gap-6 rounded-2xl border border-[#332F2B] bg-[#1E1C1A] p-8 lg:flex-row lg:items-center lg:p-10">
              <div className="flex max-w-xl flex-col gap-2">
                <h2 className="font-heading text-4xl tracking-tight text-[#F7F4EE] sm:text-5xl">
                  Start building in CodeInk today.
                </h2>
                <p className="text-base text-[#C4BEB5]">
                  Spin up your first Kubernetes + Vite sandbox with full AI
                  agent traces and instant ZIP export.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  asChild
                  className="h-10 rounded-md bg-[#C93B04] px-5 text-white hover:bg-[#FA520F]"
                >
                  <Link to={isAuth ? "/projects" : "/signup"}>
                    {isAuth ? "Go to Sandboxes" : "Create Free Account"}
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="h-10 rounded-md border-[#47423C] bg-[#262320] px-5 text-[#F7F4EE] hover:bg-[#2F2B27] hover:text-[#F7F4EE]"
                >
                  <Link to="/projects">Open Dashboard</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
