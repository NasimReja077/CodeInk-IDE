"use client";

import * as React from "react";
import { CircleXIcon } from "lucide-react";
import {
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";
import { CodeBlock, CodeBlockContent } from "@/components/ui/code-block";

/**
 * Failed step with optional stack frames.
 * Title should already say what failed (e.g. "Failed to run npm install").
 */
export function AgentStackTrace({
  title = "Something went wrong",
  error,
  stack,
  className,
  defaultOpen = true,
}) {
  const [open, setOpen] = React.useState(defaultOpen);
  const body = [error, stack].filter(Boolean).join("\n\n");

  if (!body) {
    return (
      <TraceLine status="error" className={className}>
        <TraceIcon>
          <CircleXIcon className="size-3.5" />
        </TraceIcon>
        <TraceTitle>{title}</TraceTitle>
      </TraceLine>
    );
  }

  return (
    <TraceCollapsible open={open} onOpenChange={setOpen} className={className}>
      <TraceCollapsibleTrigger>
        <TraceLine status="error">
          <TraceIcon>
            <CircleXIcon className="size-3.5" />
          </TraceIcon>
          <TraceTitle>{title}</TraceTitle>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent>
        <CodeBlock size="sm" className="mt-1">
          <CodeBlockContent
            wrap
            className="max-h-72 font-mono text-[11px] leading-relaxed text-destructive/90"
          >
            {body}
          </CodeBlockContent>
        </CodeBlock>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  );
}
