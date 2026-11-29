import { Inbox } from "lucide-react"
import { cn } from "cn"

export default function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  children,
  className,
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center shadow-soft",
        className
      )}
    >
      <span className="mb-4 grid size-12 place-items-center rounded-xl bg-muted text-muted-foreground">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      {title && (
        <h3 className="text-h4 font-semibold text-foreground">{title}</h3>
      )}
      {description && (
        <p className="mt-2 max-w-md text-small leading-body text-muted-foreground">
          {description}
        </p>
      )}
      {(action || children) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          {action}
          {children}
        </div>
      )}
    </div>
  )
}
