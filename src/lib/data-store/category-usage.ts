import type { AppData } from "./types"

export interface CategoryUsage {
  transactions: number
  budgets: number
  rules: number
}

/**
 * Plug-in point for features that reference categories.
 * PROJ-2 (transactions), PROJ-3 (budgets) and PROJ-6 (rules) each add one handler
 * to CATEGORY_USAGE_HANDLERS. Category management itself never needs to change.
 */
export interface CategoryUsageHandler {
  /** How many records of this feature use any of the given categories. */
  count(data: AppData, categoryIds: string[]): Partial<CategoryUsage>
  /**
   * Called when the given categories are deleted. Transactions are moved to
   * replacementId (null = "Unkategorisiert"); budgets and rules are removed.
   */
  onDelete(data: AppData, categoryIds: string[], replacementId: string | null): AppData
}

export const CATEGORY_USAGE_HANDLERS: CategoryUsageHandler[] = []

export function getCategoryUsage(
  data: AppData,
  categoryIds: string[],
  handlers: CategoryUsageHandler[] = CATEGORY_USAGE_HANDLERS,
): CategoryUsage {
  const usage: CategoryUsage = { transactions: 0, budgets: 0, rules: 0 }
  for (const handler of handlers) {
    const part = handler.count(data, categoryIds)
    usage.transactions += part.transactions ?? 0
    usage.budgets += part.budgets ?? 0
    usage.rules += part.rules ?? 0
  }
  return usage
}

export function totalUsage(usage: CategoryUsage): number {
  return usage.transactions + usage.budgets + usage.rules
}
