import { Badge } from "@/components/ui/badge"
import { getIntlLocale } from "@/i18n"
import { cn } from "cn"

function formatPrice(price) {
  return `৳${new Intl.NumberFormat(getIntlLocale()).format(Number(price) || 0)}`
}

export default function PriceDisplay({
  price,
  oldPrice,
  discount,
  size = "default",
  showOldPrice = true,
  className,
}) {
  const current = Number(price) || 0
  const previous =
    oldPrice === null || oldPrice === undefined ? null : Number(oldPrice) || 0
  const hasOldPrice = previous !== null && previous > current
  const discountPercent =
    discount ??
    (hasOldPrice ? Math.round(((previous - current) / previous) * 100) : null)

  return (
    <span
      className={cn(
        "inline-flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1",
        className
      )}
    >
      <span
        className={cn(
          "font-bold text-foreground",
          size === "lg" ? "text-h3" : size === "sm" ? "text-small" : "text-base"
        )}
      >
        {formatPrice(current)}
      </span>
      {showOldPrice && hasOldPrice && (
        <span className="text-small text-muted-foreground line-through">
          {formatPrice(previous)}
        </span>
      )}
      {discountPercent !== null && discountPercent > 0 && (
        <Badge variant="cta" className="shrink-0">
          -{discountPercent}%
        </Badge>
      )}
    </span>
  )
}
