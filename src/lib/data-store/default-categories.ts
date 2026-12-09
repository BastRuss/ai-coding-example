import type { Category, CategoryColor, CategoryType } from "./types"
import { generateId } from "./id"

interface DefaultMain {
  name: string
  type: CategoryType
  color: CategoryColor
  children?: string[]
}

const DEFAULTS: DefaultMain[] = [
  { name: "Wohnen", type: "expense", color: "blue", children: ["Miete", "Strom", "Internet"] },
  { name: "Lebensmittel", type: "expense", color: "green" },
  { name: "Mobilität", type: "expense", color: "orange", children: ["ÖPNV", "Auto"] },
  { name: "Versicherungen", type: "expense", color: "indigo" },
  { name: "Freizeit", type: "expense", color: "pink" },
  { name: "Gesundheit", type: "expense", color: "red" },
  { name: "Kleidung", type: "expense", color: "violet" },
  { name: "Abos", type: "expense", color: "cyan" },
  { name: "Sparen", type: "expense", color: "teal" },
  { name: "Sonstiges", type: "expense", color: "amber" },
  { name: "Gehalt", type: "income", color: "green" },
  { name: "Nebeneinkommen", type: "income", color: "lime" },
  { name: "Sonstige Einnahmen", type: "income", color: "yellow" },
]

export function createDefaultCategories(now = new Date().toISOString()): Category[] {
  const result: Category[] = []
  for (const main of DEFAULTS) {
    const mainId = generateId()
    result.push({
      id: mainId,
      name: main.name,
      type: main.type,
      color: main.color,
      parentId: null,
      createdAt: now,
      updatedAt: now,
    })
    for (const child of main.children ?? []) {
      result.push({
        id: generateId(),
        name: child,
        type: main.type,
        color: null,
        parentId: mainId,
        createdAt: now,
        updatedAt: now,
      })
    }
  }
  return result
}
