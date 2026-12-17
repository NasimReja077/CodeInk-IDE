"use client";

import * as React from "react";
import { TerminalIcon } from "lucide-react";
import {
  Trace,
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

/**
 * One shell command the agent ran (or is running).
 * Expandable output via Code Block — ideal for npm, git, build, test logs and errors.
 *
 * Props:
 * - command: string (shown in title)
 * - output: string (stdout/stderr)
 * - status: "running" | "error" | undefined (done)
 * - exitCode?: number
 * - className?: string
 */
export function AgentTerminal({
  command,
  output = "",
  status,
  exitCode,
  className,
  defaultOpen,
}) {
  const isRunning = status === "running";
  const isError = status === "error" || (exitCode != null && exitCode !== 0);
  const [open, setOpen] = React.useState(defaultOpen);

  const title = isRunning
    ? `Running ${command}`
    : isError
      ? exitCode != null
        ? `${command} exited with code ${exitCode}`
        : `Failed to run ${command}`
      : `Ran ${command}`;

  const hasOutput = Boolean(output && String(output).trim());

  // No output yet and not running → plain line
  if (!hasOutput && !isRunning) {
    return (
      <TraceLine status={isError ? "error" : undefined} className={className}>
        <TraceIcon>
          <TerminalIcon className="size-3.5" />
        </TraceIcon>
        <TraceTitle>{title}</TraceTitle>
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
            <TerminalIcon className="size-3.5" />
          </TraceIcon>
          <TraceTitle>{title}</TraceTitle>
          {hasOutput && !isRunning && (
            <TraceDescription>
              {String(output).split("\n").length} lines
            </TraceDescription>
          )}
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent>
        <CodeBlock size="sm" className="mt-1">
          <CodeBlockContent
            wrap
            className={cn(
              "max-h-64 font-mono text-[11px] leading-relaxed",
              isError && "text-destructive/90"
            )}
          >
            {output || (isRunning ? "…" : "")}
          </CodeBlockContent>
        </CodeBlock>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  );
}

/**
 * Standalone Trace wrapper when you only have one terminal step.
 */
export function AgentTerminalTrace(props) {
  return (
    <Trace className="w-full">
      <AgentTerminal {...props} />
    </Trace>
  );
}
