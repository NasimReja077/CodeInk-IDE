"use client";

import { AgentTrace } from "@/components/ui/ai/AgentTrace";
import { AgentTerminal } from "@/components/ui/ai/AgentTerminal";
import { AgentToolStep } from "@/components/ui/ai/AgentToolStep";
import { AgentStackTrace } from "@/components/ui/ai/AgentStackTrace";
import {
  TraceLine,
  TraceIcon,
  TraceTitle,
} from "@/components/ui/trace";
import { Loader2Icon, SparklesIcon } from "lucide-react";

/**
 * Maps a list of agent steps into Trace UI.
 *
 * Expected step shape (flexible):
 * {
 *   id: string,
 *   type: "status" | "terminal" | "tool" | "error" | "reasoning",
 *   title?: string,
 *   status?: "running" | "error" | "pending",
 *   command?: string,
 *   name?: string,       // tool name
 *   output?: string,
 *   error?: string,
 *   stack?: string,
 *   exitCode?: number,
 *   icon?: string,
 * }
 */
export function AgentSteps({ steps = [], className }) {
  if (!steps?.length) return null;

  return (
    <AgentTrace className={className}>
      {steps.map((step) => (
        <StepRow key={step.id || step.title + step.type} step={step} />
      ))}
    </AgentTrace>
  );
}

function StepRow({ step }) {
  const type = step.type || "status";

  if (type === "terminal" || step.command) {
    return (
      <AgentTerminal
        command={step.command || step.title || "command"}
        output={step.output}
        status={step.status}
        exitCode={step.exitCode}
      />
    );
  }

  if (type === "error") {
    return (
      <AgentStackTrace
        title={step.title || "Failed"}
        error={step.error || step.output}
        stack={step.stack}
      />
    );
  }

  if (type === "tool") {
    return (
      <AgentToolStep
        name={step.name || step.title}
        title={step.title}
        status={step.status}
        input={step.input}
        output={step.output}
        error={step.error}
        icon={step.icon}
      />
    );
  }

  // status / reasoning / default
  const isRunning = step.status === "running";
  return (
    <TraceLine status={step.status}>
      <TraceIcon>
        {isRunning ? (
          <Loader2Icon className="size-3.5 animate-spin" />
        ) : (
          <SparklesIcon className="size-3.5" />
        )}
      </TraceIcon>
      <TraceTitle>{step.title || (isRunning ? "Working…" : "Done")}</TraceTitle>
    </TraceLine>
  );
}

export default AgentSteps;
