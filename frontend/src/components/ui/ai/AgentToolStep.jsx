"use client";

import * as React from "react";
import { WrenchIcon, FileIcon, SearchIcon, GlobeIcon } from "lucide-react";
import {
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
  TraceDescription,
} from "@/components/ui/trace";
import { CodeBlock, CodeBlockContent } from "@/components/ui/code-block";
import { cn } from "@/lib/utils";

const ICON_MAP = {
  terminal: null, // use AgentTerminal instead
  file: FileIcon,
  search: SearchIcon,
  web: GlobeIcon,
  default: WrenchIcon,
};

/**
 * Generic tool call row (read_file, search, http, custom tools).
 * Prefer AgentTerminal for shell commands.
 */
export function AgentToolStep({
  name,
  title,
  status,
  input,
  output,
  error,
  icon = "default",
  className,
  defaultOpen,
}) {
  const isRunning = status === "running";
  const isError = status === "error" || Boolean(error);
  const [open, setOpen] = React.useState(defaultOpen);

  const Icon = ICON_MAP[icon] || ICON_MAP.default;
  const displayTitle =
    title ||
    (isRunning
      ? `Running ${name}…`
      : isError
        ? `Failed: ${name}`
        : `Used ${name}`);

  const detail = error || output || (input ? JSON.stringify(input, null, 2) : "");
  const hasDetail = Boolean(detail && String(detail).trim());

  if (!hasDetail && !isRunning) {
    return (
      <TraceLine status={isError ? "error" : undefined} className={className}>
        <TraceIcon>
          <Icon className="size-3.5" />
        </TraceIcon>
        <TraceTitle>{displayTitle}</TraceTitle>
      </TraceLine>
    );
  }

  return (
    <TraceCollapsible
      open={open ?? isRunning}
      onOpenChange={setOpen}
      className={className}
    >
      <TraceCollapsibleTrigger>
        <TraceLine status={isRunning ? "running" : isError ? "error" : undefined}>
          <TraceIcon>
            <Icon className="size-3.5" />
          </TraceIcon>
          <TraceTitle>{displayTitle}</TraceTitle>
          {name && !title && (
            <TraceDescription className="font-mono text-[10px]">
              {name}
            </TraceDescription>
          )}
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent>
        <CodeBlock size="sm" className="mt-1">
          <CodeBlockContent
            wrap
            className={cn(
              "max-h-56 font-mono text-[11px] leading-relaxed",
              isError && "text-destructive/90"
            )}
          >
            {detail || (isRunning ? "…" : "")}
          </CodeBlockContent>
        </CodeBlock>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  );
}
