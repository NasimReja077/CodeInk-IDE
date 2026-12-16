import { Link, Outlet } from "react-router-dom";
import { Terminal } from "lucide-react";

export default function AuthLayout() {
  return (
    <div className="grid min-h-dvh grid-cols-1 bg-[#121110] text-[#F7F4EE] lg:grid-cols-12">
      {/* Left 45% Editorial Showcase Panel */}
      <aside className="auth-sunset-mesh relative flex min-h-[260px] flex-col justify-between overflow-hidden border-b border-[#332F2B] bg-[#171614] lg:col-span-5 lg:min-h-dvh lg:border-r lg:border-b-0">
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#171614]/70 via-transparent to-[#0D0C0B]/85"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-1 flex-col justify-between gap-10 p-6 sm:p-10">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex size-8 items-center justify-center rounded-md border border-[#47423C] bg-[#262320]">
                <Terminal className="size-4 text-[#FA520F]" />
              </div>
              <span className="font-semibold tracking-tight text-[#F7F4EE]">
                CodeInk
              </span>
            </Link>
            <span className="rounded border border-[#332F2B] bg-[#262320] px-2 py-0.5 font-mono text-[11px] text-[#8E877E]">
              v2.4.0
            </span>
          </div>

          <div className="flex max-w-md flex-col gap-4">
            <p className="font-heading text-3xl leading-[1.08] tracking-tight text-[#F7F4EE] sm:text-4xl">
              “Spin up an isolated Kubernetes workspace, stream AI tool traces,
              and ship before the coffee cools.”
            </p>
            <p className="text-sm leading-relaxed text-[#C4BEB5]">
              Unified auth across{" "}
              <span className="font-mono text-xs text-[#FFB83E]">/signup</span>,{" "}
              <span className="font-mono text-xs text-[#FFB83E]">/verify-otp</span>,
              and Google OAuth 2.0.
            </p>
          </div>

          <div className="hidden max-w-md flex-col gap-2.5 rounded-xl border border-[#332F2B] bg-[#1E1C1A]/90 p-4 sm:flex">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold tracking-wider text-[#8E877E] uppercase">
                Cluster Telemetry
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#13291F] px-2.5 py-0.5 text-xs font-medium text-[#6EE7B7]">
                <span className="size-1.5 rounded-full bg-[#34B87A]" />
                Healthy
              </span>
            </div>
            <p className="font-mono text-xs text-[#F7F4EE]">
              Pod #84a2 ready in 1.4s — Vite dev server listening on :5173
            </p>
          </div>
        </div>

        <div className="sunset-stripe relative z-10 h-1.5 w-full" aria-hidden="true" />
      </aside>

      {/* Right 55% Centered Auth Card */}
      <main className="flex items-center justify-center bg-[#121110] p-6 sm:p-10 lg:col-span-7">
        <div className="w-full max-w-[440px]">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
