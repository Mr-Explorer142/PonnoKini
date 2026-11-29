import { cn } from "cn"

export default function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}) {
  return (
    <header
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        className
      )}
    >
      <div className="min-w-0 space-y-1.5">
        {eyebrow && (
          <p className="text-small font-semibold tracking-wide text-cta uppercase">
            {eyebrow}
          </p>
        )}
        <h1 className="text-h2 font-bold text-foreground sm:text-h1">{title}</h1>
        {description && (
          <p className="max-w-2xl text-small leading-body text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      )}
    </header>
  )
}
