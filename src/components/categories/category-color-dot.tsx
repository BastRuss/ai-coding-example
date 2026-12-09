import { PALETTE } from "@/lib/data-store/palette"
import type { CategoryColor } from "@/lib/data-store/types"
import { cn } from "@/lib/utils"

interface CategoryColorDotProps {
  color: CategoryColor
  className?: string
}

export function CategoryColorDot({ color, className }: CategoryColorDotProps) {
  return (
    <span
      aria-hidden
      className={cn("inline-block h-3 w-3 shrink-0 rounded-full", PALETTE[color].swatchClass, className)}
    />
  )
}
