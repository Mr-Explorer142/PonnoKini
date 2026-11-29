import { AlertTriangle, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "cn"

export default function ErrorState({
  title = "Something went wrong",
  description,
  action,
  onRetry,
  retryLabel = "Try again",
  className,
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-destructive/30 bg-destructive/5 px-6 py-12 text-center",
        className
      )}
    >
      <span className="mb-4 grid size-12 place-items-center rounded-xl bg-destructive/10 text-destructive">
        <AlertTriangle className="size-6" aria-hidden="true" />
      </span>
      <h3 className="text-h4 font-semibold text-foreground">{title}</h3>
      {description && (
        <p className="mt-2 max-w-md text-small leading-body text-muted-foreground">
          {description}
        </p>
      )}
      {onRetry && (
        <Button
          type="button"
          variant="outline"
          className="mt-5"
          onClick={onRetry}
        >
          <RotateCcw aria-hidden="true" />
          {retryLabel}
        </Button>
      )}
      {action}
    </div>
  )
}
