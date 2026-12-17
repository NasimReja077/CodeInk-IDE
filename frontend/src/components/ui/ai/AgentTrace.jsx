import { cn } from "@/lib/utils";
import { Trace } from "@/components/ui/trace";

/**
 * Root list for agent steps.
 * Drop any combination of AgentTerminal / AgentToolStep / AgentStackTrace / TraceLine inside.
 */
export function AgentTrace({ className, children, ...props }) {
  return (
    <Trace
      className={cn(
        "w-full max-w-full text-sm text-muted-foreground",
        className
      )}
      {...props}
    >
      {children}
    </Trace>
  );
}
