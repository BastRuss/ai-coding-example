/**
 * Unique id for stored records. crypto.randomUUID only exists in secure contexts
 * (https / localhost), so fall back for e.g. testing on a phone via plain http.
 */
export function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID()
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}-${Math.random()
    .toString(36)
    .slice(2, 10)}`
}
