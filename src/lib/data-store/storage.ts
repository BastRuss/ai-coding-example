import { createDefaultCategories } from "./default-categories"
import { CATEGORY_COLORS, CURRENT_SCHEMA_VERSION, type AppData, type Category } from "./types"

export const STORAGE_KEY = "budget-dashboard:data"

export type LoadResult =
  | { status: "ok"; data: AppData }
  /** Nothing stored yet: first start. */
  | { status: "empty" }
  /** Browser storage is blocked (e.g. strict private mode). */
  | { status: "unavailable" }
  /** Something is stored but can't be read safely; it must not be overwritten. */
  | { status: "unreadable" }

function getStorage(): Storage | null {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null
    const probe = `${STORAGE_KEY}:probe`
    window.localStorage.setItem(probe, "1")
    window.localStorage.removeItem(probe)
    return window.localStorage
  } catch {
    return null
  }
}

export function createInitialData(): AppData {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    initialized: true,
    categories: createDefaultCategories(),
  }
}

function isCategory(value: unknown): value is Category {
  if (!value || typeof value !== "object") return false
  const c = value as Record<string, unknown>
  return (
    typeof c.id === "string" &&
    typeof c.name === "string" &&
    (c.type === "expense" || c.type === "income") &&
    (c.color === null || CATEGORY_COLORS.includes(c.color as (typeof CATEGORY_COLORS)[number])) &&
    (c.parentId === null || typeof c.parentId === "string")
  )
}

/** Parses stored JSON. Returns null if the content is not data this app version understands. */
export function parseAppData(raw: string): AppData | null {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return null
  }
  if (!parsed || typeof parsed !== "object") return null
  const d = parsed as Record<string, unknown>
  if (typeof d.schemaVersion !== "number" || d.schemaVersion > CURRENT_SCHEMA_VERSION) return null
  if (!Array.isArray(d.categories) || !d.categories.every(isCategory)) return null
  // Future schema migrations (schemaVersion < CURRENT_SCHEMA_VERSION) go here.
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    initialized: d.initialized === true,
    categories: d.categories,
  }
}

export function loadAppData(): LoadResult {
  const storage = getStorage()
  if (!storage) return { status: "unavailable" }
  let raw: string | null
  try {
    raw = storage.getItem(STORAGE_KEY)
  } catch {
    return { status: "unavailable" }
  }
  if (raw === null) return { status: "empty" }
  const data = parseAppData(raw)
  return data ? { status: "ok", data } : { status: "unreadable" }
}

/** Writes the whole data store. Throws if the browser refuses (quota exceeded, blocked). */
export function saveAppData(data: AppData): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}
