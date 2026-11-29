import { useEffect, useState } from "react"
import { X } from "lucide-react"
import PageHeader from "@/components/PageHeader"
import EmptyStateBase from "@/components/EmptyState"
import { Alert, AlertAction, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Pagination as PaginationRoot,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Skeleton } from "@/components/ui/skeleton"
import { Table } from "@/components/ui/table"
import { cn } from "cn"

export function PageHeading({ title, description, action }) {
  return <PageHeader title={title} description={description} actions={action} />
}

export function Panel({
  title,
  description,
  action,
  children,
  className,
  bodyClassName,
  ...props
}) {
  const hasHeader = title || description || action

  return (
    <section
      className={cn(
        "min-w-0 rounded-2xl border border-border bg-card shadow-soft",
        className
      )}
      {...props}
    >
      {hasHeader && (
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="min-w-0 space-y-1">
            {title && (
              <h2 className="truncate text-h4 font-semibold text-foreground">
                {title}
              </h2>
            )}
            {description && (
              <p className="text-small leading-body text-muted-foreground">
                {description}
              </p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={cn("min-w-0 p-4 sm:p-5", bodyClassName)}>{children}</div>
    </section>
  )
}

export function Field({
  label,
  htmlFor,
  hint,
  required = false,
  children,
  className,
}) {
  return (
    <div className={cn("min-w-0 space-y-2", className)}>
      {label && (
        <Label htmlFor={htmlFor} className="text-small text-muted-foreground">
          {label}
          {required && <span className="text-cta">*</span>}
        </Label>
      )}
      {children}
      {hint && <p className="text-caption text-muted-foreground">{hint}</p>}
    </div>
  )
}

export function FilterBar({ children, className, ...props }) {
  return (
    <div
      className={cn(
        "grid min-w-0 gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft sm:grid-cols-2 lg:grid-cols-[minmax(12rem,1fr)_minmax(10rem,0.7fr)_minmax(10rem,0.7fr)_auto] lg:items-end",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function AdminTable({ children, className, minWidthClass }) {
  return (
    <div className="min-w-0 overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
      <Table className={cn(minWidthClass, className)}>{children}</Table>
    </div>
  )
}

export function Notice({ children, variant = "error" }) {
  if (!children) return null

  return (
    <TimedNotice key={`${variant}:${children}`} variant={variant}>
      {children}
    </TimedNotice>
  )
}

function TimedNotice({ children, variant }) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const timeout = window.setTimeout(() => setVisible(false), 5000)
    return () => window.clearTimeout(timeout)
  }, [])

  if (!visible) return null

  const isError = variant === "error"

  return (
    <Alert
      role={isError ? "alert" : "status"}
      variant={isError ? "destructive" : "default"}
      className={
        isError
          ? "border-destructive/30 bg-destructive/10"
          : "border-success/30 bg-success/10"
      }
    >
      <AlertDescription
        className={isError ? "text-destructive" : "text-success"}
      >
        {children}
      </AlertDescription>
      <AlertAction>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Close notification"
          onClick={() => setVisible(false)}
        >
          <X aria-hidden="true" />
        </Button>
      </AlertAction>
    </Alert>
  )
}

export function Loading({ label = "Loading...", variant = "table" }) {
  if (variant === "cards") {
    return (
      <div role="status" className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <span className="sr-only">{label}</span>
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-soft"
          >
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-16 w-full rounded-xl" />
          </div>
        ))}
      </div>
    )
  }

  if (variant === "chart") {
    return (
      <div role="status" className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-soft">
        <span className="sr-only">{label}</span>
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="mt-5 h-64 w-full rounded-xl" />
      </div>
    )
  }

  return (
    <div
      role="status"
      className="space-y-3 rounded-2xl border border-border bg-card p-6 shadow-soft"
    >
      <span className="sr-only">{label}</span>
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-12 w-full rounded-xl" />
      <Skeleton className="h-12 w-full rounded-xl" />
      <Skeleton className="h-12 w-full rounded-xl" />
    </div>
  )
}

export function EmptyState({
  children,
  title,
  description,
  icon,
  action,
  className,
}) {
  return (
    <EmptyStateBase
      title={title ?? children}
      description={description}
      icon={icon}
      action={action}
      className={className}
    />
  )
}

export function Pagination({ meta, page, setPage }) {
  if (!meta || meta.last_page <= 1) return null

  const previousDisabled = page <= 1
  const nextDisabled = page >= meta.last_page

  return (
    <PaginationRoot>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            aria-disabled={previousDisabled}
            className={previousDisabled ? "pointer-events-none opacity-50" : undefined}
            onClick={() => setPage(page - 1)}
          />
        </PaginationItem>
        <PaginationItem>
          <span className="px-3 text-small text-muted-foreground">
            Page {page} of {meta.last_page}
          </span>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext
            aria-disabled={nextDisabled}
            className={nextDisabled ? "pointer-events-none opacity-50" : undefined}
            onClick={() => setPage(page + 1)}
          />
        </PaginationItem>
      </PaginationContent>
    </PaginationRoot>
  )
}
