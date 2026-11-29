import { cn } from "cn"

const spacingStyles = {
  default: "py-12 sm:py-16 lg:py-20",
  compact: "py-8 sm:py-12",
  none: "",
}

export default function Section({
  as: Component = "section",
  eyebrow,
  title,
  description,
  action,
  spacing = "default",
  className,
  children,
  ...props
}) {
  const hasHeader = eyebrow || title || description || action

  return (
    <Component
      className={cn("min-w-0", spacingStyles[spacing], className)}
      {...props}
    >
      {hasHeader && (
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 space-y-1.5">
            {eyebrow && (
              <p className="text-small font-semibold tracking-wide text-cta uppercase">
                {eyebrow}
              </p>
            )}
            {title && (
              <h2 className="text-h2 font-bold tracking-tight text-foreground">
                {title}
              </h2>
            )}
            {description && (
              <p className="max-w-2xl text-small leading-body text-muted-foreground">
                {description}
              </p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </Component>
  )
}
