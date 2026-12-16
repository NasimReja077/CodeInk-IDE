import { Terminal } from "lucide-react";

export default function LoadingScreen({
  fullScreen = true,
  message = "Loading CodeInk...",
}) {
  return (
    <div
      className={`${
        fullScreen ? "min-h-dvh" : "min-h-[320px] h-full"
      } flex w-full flex-col items-center justify-center gap-4 bg-[#121110] px-4 text-[#F7F4EE]`}
    >
      <div className="relative flex size-14 items-center justify-center rounded-xl border border-[#FA520F]/40 bg-[#1E1C1A] shadow-[0_0_32px_-8px_rgba(250,82,15,0.4)]">
        <Terminal className="size-6 text-[#FA520F]" />
        <span className="absolute -inset-1 rounded-2xl border border-[#FA520F]/25 border-t-[#FFB83E] animate-spin" />
      </div>
      <div className="flex flex-col items-center gap-1">
        <span className="text-sm font-medium text-[#F7F4EE]">{message}</span>
        <span className="font-mono text-xs text-[#8E877E]">
          Warm Carbon • Kubernetes Sandbox
        </span>
      </div>
    </div>
  );
}
