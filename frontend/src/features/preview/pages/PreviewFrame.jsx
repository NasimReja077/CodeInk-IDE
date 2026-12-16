import { useState } from "react";
import { useSelector } from "react-redux";
import {
  ExternalLink,
  Loader2,
  Monitor,
  RefreshCw,
  Smartphone,
  Tablet,
} from "lucide-react";

const VIEWPORTS = {
  desktop: { width: "100%", label: "Desktop" },
  tablet: { width: "768px", label: "Tablet" },
  mobile: { width: "390px", label: "Mobile" },
};

export default function PreviewFrame() {
  const sandboxId = useSelector((s) => s.sandbox.id);
  const previewUrl = useSelector((s) => s.sandbox.previewUrl);
  const running = useSelector((s) => s.sandbox.running);

  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [viewport, setViewport] = useState("desktop");

  const resolvedUrl =
    previewUrl ||
    (sandboxId ? `/api/sandbox/preview/${encodeURIComponent(sandboxId)}/` : "");

  const handleRefresh = () => {
    setLoading(true);
    setRefreshKey((k) => k + 1);
  };

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#0D0C0B]">
      {/* Browser Chrome Bar */}
      <div className="flex h-9 shrink-0 items-center justify-between gap-2 border-b border-[#47423C] bg-[#1E1C1A] px-2.5">
        <button
          type="button"
          onClick={handleRefresh}
          disabled={!resolvedUrl}
          aria-label="Reload preview"
          className="flex size-7 shrink-0 items-center justify-center rounded text-[#C4BEB5] transition-colors hover:bg-[#262320] hover:text-[#F7F4EE] disabled:opacity-40"
        >
          <RefreshCw className={`size-3.5 ${loading && resolvedUrl ? "animate-spin text-[#FFB83E]" : ""}`} />
        </button>

        {/* Address Bar */}
        <div className="flex h-7 min-w-0 flex-1 items-center gap-2 rounded border border-[#34B87A]/35 bg-[#0D0C0B] px-2.5">
          <span
            className={`size-1.5 shrink-0 rounded-full ${
              running ? "bg-[#34B87A]" : "bg-[#8E877E]"
            }`}
          />
          <span className="truncate font-mono text-xs text-[#C4BEB5]">
            {resolvedUrl || "Sandbox preview inactive"}
          </span>
        </div>

        {/* Viewport & Open External */}
        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={() => setViewport("desktop")}
            title="Desktop viewport"
            className={`flex size-7 items-center justify-center rounded transition-colors ${
              viewport === "desktop"
                ? "bg-[#262320] text-[#FFB83E]"
                : "text-[#8E877E] hover:bg-[#262320] hover:text-[#F7F4EE]"
            }`}
          >
            <Monitor className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setViewport("tablet")}
            title="Tablet viewport (768px)"
            className={`flex size-7 items-center justify-center rounded transition-colors ${
              viewport === "tablet"
                ? "bg-[#262320] text-[#FFB83E]"
                : "text-[#8E877E] hover:bg-[#262320] hover:text-[#F7F4EE]"
            }`}
          >
            <Tablet className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setViewport("mobile")}
            title="Mobile viewport (390px)"
            className={`flex size-7 items-center justify-center rounded transition-colors ${
              viewport === "mobile"
                ? "bg-[#262320] text-[#FFB83E]"
                : "text-[#8E877E] hover:bg-[#262320] hover:text-[#F7F4EE]"
            }`}
          >
            <Smartphone className="size-3.5" />
          </button>

          {resolvedUrl && (
            <a
              href={resolvedUrl}
              target="_blank"
              rel="noreferrer"
              title="Open preview in new tab"
              className="flex size-7 items-center justify-center rounded text-[#C4BEB5] transition-colors hover:bg-[#262320] hover:text-[#FA520F]"
            >
              <ExternalLink className="size-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* Viewport Frame */}
      <div className="relative flex flex-1 items-stretch justify-center overflow-auto bg-[#171614] p-2">
        {!resolvedUrl ? (
          <div className="flex flex-col items-center justify-center gap-2 text-center">
            <Loader2 className="size-6 animate-spin text-[#FA520F]" />
            <p className="text-xs text-[#C4BEB5]">Waiting for sandbox preview…</p>
          </div>
        ) : (
          <div
            style={{ width: VIEWPORTS[viewport].width, maxWidth: "100%" }}
            className="relative h-full overflow-hidden rounded-lg border border-[#332F2B] bg-white shadow-xl transition-all duration-200"
          >
            {loading && (
              <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#121110]/70 backdrop-blur-[1px]">
                <div className="flex items-center gap-2 rounded-md border border-[#47423C] bg-[#1E1C1A] px-3 py-1.5 text-xs text-[#F7F4EE]">
                  <Loader2 className="size-3.5 animate-spin text-[#FA520F]" />
                  <span>Loading preview…</span>
                </div>
              </div>
            )}
            <iframe
              key={refreshKey}
              src={resolvedUrl}
              title="Sandbox Live Preview"
              onLoad={() => setLoading(false)}
              className="h-full w-full border-0"
            />
          </div>
        )}
      </div>
    </div>
  );
}
