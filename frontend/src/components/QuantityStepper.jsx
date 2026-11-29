import { Minus, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "cn"

export default function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  disabled = false,
  className,
  inputClassName,
}) {
  const current = Math.min(max, Math.max(min, Number(value) || min))
  const update = (next) => onChange?.(Math.min(max, Math.max(min, next)))

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-lg border border-border bg-card shadow-soft",
        className
      )}
    >
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Decrease quantity"
        disabled={disabled || current <= min}
        onClick={() => update(current - 1)}
      >
        <Minus aria-hidden="true" />
      </Button>
      <Input
        type="number"
        inputMode="numeric"
        aria-label="Quantity"
        min={min}
        max={max}
        value={current}
        disabled={disabled}
        onChange={(event) => update(Number(event.target.value))}
        className={cn(
          "h-10 w-12 rounded-none border-x border-y-0 bg-transparent px-1 text-center text-base font-semibold shadow-none [appearance:textfield] focus-visible:ring-0 [&::-webkit-inner-spin-button]:appearance-none",
          inputClassName
        )}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Increase quantity"
        disabled={disabled || current >= max}
        onClick={() => update(current + 1)}
      >
        <Plus aria-hidden="true" />
      </Button>
    </div>
  )
}
