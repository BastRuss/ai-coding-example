"use client"

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { PALETTE } from "@/lib/data-store/palette"
import { CATEGORY_COLORS, type CategoryColor } from "@/lib/data-store/types"
import { cn } from "@/lib/utils"

export const INHERIT_COLOR = "inherit"
export type ColorChoice = CategoryColor | typeof INHERIT_COLOR

interface ColorSwatchPickerProps {
  value: ColorChoice
  onChange: (value: ColorChoice) => void
  /** If set, an extra "Wie Hauptkategorie" option is shown with this color. */
  inheritedColor?: CategoryColor
  id?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
}

const swatchItemClass =
  "h-8 w-8 border-2 border-transparent text-white data-[state=checked]:ring-2 data-[state=checked]:ring-foreground data-[state=checked]:ring-offset-2 [&_svg]:h-3 [&_svg]:w-3"

export function ColorSwatchPicker({ value, onChange, inheritedColor, ...rest }: ColorSwatchPickerProps) {
  return (
    <RadioGroup
      value={value}
      onValueChange={(v) => onChange(v as ColorChoice)}
      className="flex flex-wrap gap-3"
      aria-label="Farbe"
      {...rest}
    >
      {inheritedColor && (
        <label className="flex cursor-pointer items-center gap-2 pr-2 text-sm">
          <RadioGroupItem
            value={INHERIT_COLOR}
            aria-label={`Wie Hauptkategorie (${PALETTE[inheritedColor].label})`}
            className={cn(swatchItemClass, PALETTE[inheritedColor].swatchClass)}
          />
          Wie Hauptkategorie
        </label>
      )}
      {CATEGORY_COLORS.map((color) => (
        <RadioGroupItem
          key={color}
          value={color}
          aria-label={PALETTE[color].label}
          title={PALETTE[color].label}
          className={cn(swatchItemClass, PALETTE[color].swatchClass)}
        />
      ))}
    </RadioGroup>
  )
}
