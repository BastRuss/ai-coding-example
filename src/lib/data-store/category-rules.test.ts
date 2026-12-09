import { describe, expect, it } from "vitest"

import type { CategoryUsageHandler } from "./category-usage"
import { getCategoryUsage } from "./category-usage"
import {
  addCategory,
  buildCategoryTree,
  deleteCategory,
  getReplacementCandidates,
  resolveColor,
  suggestColor,
  updateCategory,
  validateCategoryName,
} from "./category-rules"
import type { AppData, Category } from "./types"

const NOW = "2026-12-09T10:00:00.000Z"

function cat(partial: Partial<Category> & Pick<Category, "id" | "name">): Category {
  return {
    type: "expense",
    color: partial.parentId ? null : "blue",
    parentId: null,
    createdAt: NOW,
    updatedAt: NOW,
    ...partial,
  }
}

function makeData(categories: Category[]): AppData {
  return { schemaVersion: 1, initialized: true, categories }
}

const wohnen = cat({ id: "wohnen", name: "Wohnen", color: "blue" })
const miete = cat({ id: "miete", name: "Miete", parentId: "wohnen" })
const strom = cat({ id: "strom", name: "Strom", parentId: "wohnen", color: "yellow" })
const freizeit = cat({ id: "freizeit", name: "Freizeit", color: "pink" })
const gehalt = cat({ id: "gehalt", name: "Gehalt", type: "income", color: "green" })
const base = () => makeData([wohnen, miete, strom, freizeit, gehalt])

describe("validateCategoryName", () => {
  const categories = base().categories

  it("rejects empty and whitespace-only names", () => {
    expect(validateCategoryName(categories, "", null)).toBe("Bitte einen Namen eingeben")
    expect(validateCategoryName(categories, "   ", null)).toBe("Bitte einen Namen eingeben")
  })

  it("rejects names longer than 40 characters after trimming", () => {
    expect(validateCategoryName(categories, "a".repeat(41), null)).toMatch(/höchstens 40/)
    expect(validateCategoryName(categories, `  ${"a".repeat(40)}  `, null)).toBeNull()
  })

  it("rejects duplicate main category names ignoring case and spaces", () => {
    expect(validateCategoryName(categories, "freizeit ", null)).toBe("Diese Kategorie existiert bereits")
  })

  it("allows the same subcategory name under different main categories", () => {
    expect(validateCategoryName(categories, "Miete", "freizeit")).toBeNull()
    expect(validateCategoryName(categories, "MIETE", "wohnen")).toBe("Diese Kategorie existiert bereits")
  })

  it("ignores the category being edited", () => {
    expect(validateCategoryName(categories, "Freizeit", null, "freizeit")).toBeNull()
  })
})

describe("buildCategoryTree", () => {
  it("sorts main and subcategories alphabetically per type", () => {
    const tree = buildCategoryTree(base().categories, "expense")
    expect(tree.map((n) => n.category.name)).toEqual(["Freizeit", "Wohnen"])
    expect(tree[1].children.map((c) => c.name)).toEqual(["Miete", "Strom"])
    expect(buildCategoryTree(base().categories, "income").map((n) => n.category.name)).toEqual(["Gehalt"])
  })

  it("sorts German umlauts naturally", () => {
    const tree = buildCategoryTree(
      [cat({ id: "1", name: "Zoo" }), cat({ id: "2", name: "Ärzte" }), cat({ id: "3", name: "Bus" })],
      "expense",
    )
    expect(tree.map((n) => n.category.name)).toEqual(["Ärzte", "Bus", "Zoo"])
  })
})

describe("colors", () => {
  it("resolves inherited subcategory colors from the main category", () => {
    const { categories } = base()
    expect(resolveColor(miete, categories)).toBe("blue")
    expect(resolveColor(strom, categories)).toBe("yellow")
  })

  it("inheriting subcategories follow a color change of the main category", () => {
    const next = updateCategory(base(), "wohnen", { color: "red" }, NOW)
    const get = (id: string) => next.categories.find((c) => c.id === id)!
    expect(resolveColor(get("miete"), next.categories)).toBe("red")
    expect(resolveColor(get("strom"), next.categories)).toBe("yellow")
  })

  it("suggests a palette color not yet used by main categories", () => {
    expect(suggestColor(base().categories)).toBe("red")
  })
})

describe("addCategory", () => {
  it("trims the name and adds a main category", () => {
    const next = addCategory(base(), { name: "  Urlaub  ", type: "expense", color: "teal", parentId: null }, NOW)
    const added = next.categories.at(-1)!
    expect(added).toMatchObject({ name: "Urlaub", type: "expense", color: "teal", parentId: null })
  })

  it("subcategories always take the type of their main category", () => {
    const next = addCategory(base(), { name: "Bonus", type: "expense", color: null, parentId: "gehalt" }, NOW)
    expect(next.categories.at(-1)).toMatchObject({ type: "income", parentId: "gehalt", color: null })
  })

  it("does not allow a third level", () => {
    expect(() =>
      addCategory(base(), { name: "X", type: "expense", color: null, parentId: "miete" }, NOW),
    ).toThrow()
  })

  it("does not change the original data", () => {
    const data = base()
    addCategory(data, { name: "Urlaub", type: "expense", color: "teal", parentId: null }, NOW)
    expect(data.categories).toHaveLength(5)
  })
})

describe("updateCategory", () => {
  it("moves a subcategory to another main category of the same type", () => {
    const next = updateCategory(base(), "miete", { parentId: "freizeit" }, NOW)
    expect(next.categories.find((c) => c.id === "miete")!.parentId).toBe("freizeit")
  })

  it("refuses to move a subcategory to a main category of another type", () => {
    expect(() => updateCategory(base(), "miete", { parentId: "gehalt" }, NOW)).toThrow()
  })

  it("changes the type of a main category together with its subcategories", () => {
    const next = updateCategory(base(), "wohnen", { type: "income" }, NOW)
    const types = next.categories.filter((c) => ["wohnen", "miete", "strom"].includes(c.id)).map((c) => c.type)
    expect(types).toEqual(["income", "income", "income"])
  })

  it("ignores a type change for subcategories", () => {
    const next = updateCategory(base(), "miete", { type: "income" }, NOW)
    expect(next.categories.find((c) => c.id === "miete")!.type).toBe("expense")
  })

  it("never removes the color of a main category", () => {
    const next = updateCategory(base(), "wohnen", { color: null }, NOW)
    expect(next.categories.find((c) => c.id === "wohnen")!.color).toBe("blue")
  })
})

describe("deleteCategory", () => {
  it("deletes a main category together with its subcategories", () => {
    const next = deleteCategory(base(), "wohnen", null, [])
    expect(next.categories.map((c) => c.id)).toEqual(["freizeit", "gehalt"])
  })

  it("deletes only the subcategory itself", () => {
    const next = deleteCategory(base(), "miete", null, [])
    expect(next.categories.map((c) => c.id)).toEqual(["wohnen", "strom", "freizeit", "gehalt"])
  })

  it("offers only same-type replacements that are not deleted with it", () => {
    const ids = getReplacementCandidates(base().categories, "wohnen").map((c) => c.id)
    expect(ids).toEqual(["freizeit"])
    expect(getReplacementCandidates(base().categories, "gehalt")).toEqual([])
  })

  it("refuses a replacement that is deleted at the same time", () => {
    expect(() => deleteCategory(base(), "wohnen", "miete", [])).toThrow()
  })

  it("passes all deleted ids and the replacement to the usage handlers", () => {
    const calls: { ids: string[]; replacement: string | null }[] = []
    const handler: CategoryUsageHandler = {
      count: (_data, ids) => ({ transactions: ids.length }),
      onDelete: (data, ids, replacement) => {
        calls.push({ ids, replacement })
        return data
      },
    }
    expect(getCategoryUsage(base(), ["wohnen", "miete"], [handler]).transactions).toBe(2)
    deleteCategory(base(), "wohnen", "freizeit", [handler])
    expect(calls).toEqual([{ ids: ["wohnen", "miete", "strom"], replacement: "freizeit" }])
  })
})
