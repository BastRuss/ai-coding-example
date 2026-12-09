import { CATEGORY_USAGE_HANDLERS, type CategoryUsageHandler } from "./category-usage"
import { generateId } from "./id"
import {
  CATEGORY_COLORS,
  type AppData,
  type Category,
  type CategoryColor,
  type CategoryType,
} from "./types"

export const CATEGORY_NAME_MAX_LENGTH = 40

const collator = new Intl.Collator("de", { sensitivity: "base" })

export function compareByName(a: Category, b: Category): number {
  return collator.compare(a.name, b.name)
}

function nameKey(name: string): string {
  return name.trim().toLocaleLowerCase("de")
}

export function getChildren(categories: Category[], parentId: string): Category[] {
  return categories.filter((c) => c.parentId === parentId).sort(compareByName)
}

export function getMainCategories(categories: Category[], type?: CategoryType): Category[] {
  return categories
    .filter((c) => c.parentId === null && (type === undefined || c.type === type))
    .sort(compareByName)
}

export interface CategoryTreeNode {
  category: Category
  children: Category[]
}

/** Main categories of one type, alphabetical, each with its alphabetical subcategories. */
export function buildCategoryTree(categories: Category[], type: CategoryType): CategoryTreeNode[] {
  return getMainCategories(categories, type).map((category) => ({
    category,
    children: getChildren(categories, category.id),
  }))
}

/** The color to display: own color, else the main category's color. */
export function resolveColor(category: Category, categories: Category[]): CategoryColor {
  if (category.color) return category.color
  const parent = categories.find((c) => c.id === category.parentId)
  return parent?.color ?? "blue"
}

/** First palette color not yet used by a main category, so new categories are easy to tell apart. */
export function suggestColor(categories: Category[]): CategoryColor {
  const used = new Set(categories.filter((c) => c.parentId === null).map((c) => c.color))
  return CATEGORY_COLORS.find((color) => !used.has(color)) ?? "blue"
}

/**
 * Returns a German error message, or null if the name is valid.
 * Names must be unique (ignoring case and surrounding spaces) among main categories,
 * or among the subcategories of the same main category.
 */
export function validateCategoryName(
  categories: Category[],
  name: string,
  parentId: string | null,
  excludeId?: string,
): string | null {
  const trimmed = name.trim()
  if (trimmed.length === 0) return "Bitte einen Namen eingeben"
  if (trimmed.length > CATEGORY_NAME_MAX_LENGTH)
    return `Der Name darf höchstens ${CATEGORY_NAME_MAX_LENGTH} Zeichen lang sein`
  const key = nameKey(trimmed)
  const duplicate = categories.some(
    (c) => c.id !== excludeId && c.parentId === parentId && nameKey(c.name) === key,
  )
  return duplicate ? "Diese Kategorie existiert bereits" : null
}

export interface NewCategoryInput {
  name: string
  type: CategoryType
  color: CategoryColor | null
  parentId: string | null
}

export function addCategory(data: AppData, input: NewCategoryInput, now = new Date().toISOString()): AppData {
  const parent = input.parentId ? data.categories.find((c) => c.id === input.parentId) : undefined
  if (input.parentId && !parent) throw new Error("Hauptkategorie nicht gefunden")
  if (parent && parent.parentId !== null) throw new Error("Unterkategorien können keine Unterkategorien haben")
  const category: Category = {
    id: generateId(),
    name: input.name.trim(),
    // Subcategories always inherit the type of their main category.
    type: parent ? parent.type : input.type,
    // Main categories always need a color.
    color: parent ? input.color : (input.color ?? suggestColor(data.categories)),
    parentId: parent ? parent.id : null,
    createdAt: now,
    updatedAt: now,
  }
  return { ...data, categories: [...data.categories, category] }
}

export interface CategoryChanges {
  name?: string
  color?: CategoryColor | null
  type?: CategoryType
  /** Subcategories only: move to another main category of the same type. */
  parentId?: string
}

export function updateCategory(
  data: AppData,
  id: string,
  changes: CategoryChanges,
  now = new Date().toISOString(),
): AppData {
  const current = data.categories.find((c) => c.id === id)
  if (!current) throw new Error("Kategorie nicht gefunden")
  const isMain = current.parentId === null

  let parentId = current.parentId
  let type = current.type
  if (!isMain && changes.parentId !== undefined && changes.parentId !== current.parentId) {
    const newParent = data.categories.find((c) => c.id === changes.parentId)
    if (!newParent || newParent.parentId !== null) throw new Error("Hauptkategorie nicht gefunden")
    if (newParent.type !== current.type)
      throw new Error("Unterkategorien können nur innerhalb desselben Typs verschoben werden")
    parentId = newParent.id
  }
  if (isMain && changes.type !== undefined) type = changes.type

  const updated: Category = {
    ...current,
    name: changes.name !== undefined ? changes.name.trim() : current.name,
    color: changes.color !== undefined ? (isMain ? (changes.color ?? current.color) : changes.color) : current.color,
    parentId,
    type,
    updatedAt: now,
  }

  const typeChanged = isMain && type !== current.type
  return {
    ...data,
    categories: data.categories.map((c) => {
      if (c.id === id) return updated
      // Subcategories follow a type change of their main category.
      if (typeChanged && c.parentId === id) return { ...c, type, updatedAt: now }
      return c
    }),
  }
}

/** The category itself plus all its subcategories. */
export function getDeletionIds(categories: Category[], id: string): string[] {
  return [id, ...categories.filter((c) => c.parentId === id).map((c) => c.id)]
}

/** Categories that can take over the transactions of the deleted ones. */
export function getReplacementCandidates(categories: Category[], id: string): Category[] {
  const target = categories.find((c) => c.id === id)
  if (!target) return []
  const excluded = new Set(getDeletionIds(categories, id))
  return categories.filter((c) => c.type === target.type && !excluded.has(c.id))
}

/**
 * Deletes a category (and its subcategories). Other features move their transactions
 * to replacementId (null = "Unkategorisiert") and drop budgets/rules, all in one new state.
 */
export function deleteCategory(
  data: AppData,
  id: string,
  replacementId: string | null,
  handlers: CategoryUsageHandler[] = CATEGORY_USAGE_HANDLERS,
): AppData {
  const ids = getDeletionIds(data.categories, id)
  if (replacementId && ids.includes(replacementId))
    throw new Error("Die Ersatzkategorie wird selbst gelöscht")
  let next = data
  for (const handler of handlers) next = handler.onDelete(next, ids, replacementId)
  const removed = new Set(ids)
  return { ...next, categories: next.categories.filter((c) => !removed.has(c.id)) }
}
