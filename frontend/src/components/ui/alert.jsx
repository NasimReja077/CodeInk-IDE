import { cn } from "cn"

function Alert({ className, variant = "default", ...props }) {
  return (
    <div
      role="alert"
      data-slot="alert"
      data-variant={variant}
      className={cn(
        "relative w-full rounded-lg border px-3 py-2 text-sm",
        variant === "destructive"
          ? "border-destructive/50 bg-destructive/5 text-destructive"
          : "border-border bg-card text-card-foreground",
        className
      )}
      {...props}
    />
  )
}

function AlertTitle({ className, ...props }) {
  return (
    <div
      data-slot="alert-title"
      className={cn("font-medium leading-none", className)}
      {...props}
    />
  )
}

function AlertDescription({ className, ...props }) {
  return (
    <div
      data-slot="alert-description"
      className={cn("mt-1 text-sm opacity-90", className)}
      {...props}
    />
  )
}

export { Alert, AlertTitle, AlertDescription }
