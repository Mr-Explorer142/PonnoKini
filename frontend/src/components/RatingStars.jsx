import { Star } from "lucide-react"
import { getIntlLocale } from "@/i18n"
import { cn } from "cn"

export default function RatingStars({
  value,
  count,
  showValue = true,
  size = "sm",
  className,
}) {
  const rating = Number(value) || 0
  const reviewCount = Number(count) || 0

  if (rating <= 0 && reviewCount <= 0) return null

  const starSize = size === "lg" ? "size-5" : size === "md" ? "size-4" : "size-3.5"

  return (
    <span
      className={cn("inline-flex min-w-0 items-center gap-1.5", className)}
      aria-label={`${rating.toFixed(1)} out of 5`}
    >
      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => (
          <Star
            key={index}
            className={cn(
              starSize,
              index < Math.round(rating)
                ? "fill-accent text-accent"
                : "text-muted-foreground/40"
            )}
          />
        ))}
      </span>
      {showValue && rating > 0 && (
        <span className="text-small font-medium text-foreground">
          {rating.toFixed(1)}
        </span>
      )}
      {reviewCount > 0 && (
        <span className="text-small text-muted-foreground">
          ({new Intl.NumberFormat(getIntlLocale()).format(reviewCount)})
        </span>
      )}
    </span>
  )
}
