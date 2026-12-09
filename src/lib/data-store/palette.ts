import type { CategoryColor } from "./types"

interface PaletteEntry {
  label: string
  /** Tailwind classes for a filled swatch/dot, with a lighter shade in dark mode. */
  swatchClass: string
}

// Class names must be written out in full so Tailwind includes them in the build.
export const PALETTE: Record<CategoryColor, PaletteEntry> = {
  red: { label: "Rot", swatchClass: "bg-red-500 dark:bg-red-400" },
  orange: { label: "Orange", swatchClass: "bg-orange-500 dark:bg-orange-400" },
  amber: { label: "Bernstein", swatchClass: "bg-amber-500 dark:bg-amber-400" },
  yellow: { label: "Gelb", swatchClass: "bg-yellow-400 dark:bg-yellow-300" },
  lime: { label: "Limette", swatchClass: "bg-lime-500 dark:bg-lime-400" },
  green: { label: "Grün", swatchClass: "bg-green-600 dark:bg-green-500" },
  teal: { label: "Türkis", swatchClass: "bg-teal-500 dark:bg-teal-400" },
  cyan: { label: "Cyan", swatchClass: "bg-cyan-500 dark:bg-cyan-400" },
  blue: { label: "Blau", swatchClass: "bg-blue-600 dark:bg-blue-500" },
  indigo: { label: "Indigo", swatchClass: "bg-indigo-600 dark:bg-indigo-400" },
  violet: { label: "Violett", swatchClass: "bg-violet-600 dark:bg-violet-400" },
  pink: { label: "Pink", swatchClass: "bg-pink-500 dark:bg-pink-400" },
}
