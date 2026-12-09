export type CategoryType = "expense" | "income"

export const CATEGORY_COLORS = [
  "red",
  "orange",
  "amber",
  "yellow",
  "lime",
  "green",
  "teal",
  "cyan",
  "blue",
  "indigo",
  "violet",
  "pink",
] as const

export type CategoryColor = (typeof CATEGORY_COLORS)[number]

export interface Category {
  id: string
  name: string
  type: CategoryType
  /** Main categories always have a color. Subcategories may use null = "same as main category". */
  color: CategoryColor | null
  /** null for main categories, the main category's id for subcategories. */
  parentId: string | null
  createdAt: string
  updatedAt: string
}

/**
 * Everything the app stores in the browser, in one versioned entry.
 * Later features add their collections here (transactions, budgets, rules, ...).
 */
export interface AppData {
  schemaVersion: number
  /** Set once the default categories were created, so they are never re-created. */
  initialized: boolean
  categories: Category[]
}

export const CURRENT_SCHEMA_VERSION = 1
