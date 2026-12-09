import { afterEach, describe, expect, it } from "vitest"

import { STORAGE_KEY, createInitialData, loadAppData, parseAppData, saveAppData } from "./storage"

afterEach(() => window.localStorage.clear())

describe("createInitialData", () => {
  it("creates the German default set exactly as specified", () => {
    const data = createInitialData()
    const byName = (name: string) => data.categories.find((c) => c.name === name)!
    const childrenOf = (name: string) =>
      data.categories.filter((c) => c.parentId === byName(name).id).map((c) => c.name)

    expect(data.initialized).toBe(true)
    expect(data.categories.filter((c) => !c.parentId && c.type === "expense").map((c) => c.name)).toEqual([
      "Wohnen",
      "Lebensmittel",
      "Mobilität",
      "Versicherungen",
      "Freizeit",
      "Gesundheit",
      "Kleidung",
      "Abos",
      "Sparen",
      "Sonstiges",
    ])
    expect(data.categories.filter((c) => c.type === "income").map((c) => c.name)).toEqual([
      "Gehalt",
      "Nebeneinkommen",
      "Sonstige Einnahmen",
    ])
    expect(childrenOf("Wohnen")).toEqual(["Miete", "Strom", "Internet"])
    expect(childrenOf("Mobilität")).toEqual(["ÖPNV", "Auto"])
  })

  it("gives every default main category a color and lets subcategories inherit", () => {
    const data = createInitialData()
    for (const c of data.categories) {
      if (c.parentId) expect(c.color).toBeNull()
      else expect(c.color).not.toBeNull()
    }
    const expenseColors = data.categories.filter((c) => !c.parentId && c.type === "expense").map((c) => c.color)
    expect(new Set(expenseColors).size).toBe(expenseColors.length)
  })
})

describe("loadAppData / saveAppData", () => {
  it("reports an empty store on first start", () => {
    expect(loadAppData()).toEqual({ status: "empty" })
  })

  it("round-trips saved data", () => {
    const data = createInitialData()
    saveAppData(data)
    expect(loadAppData()).toEqual({ status: "ok", data })
  })

  it("keeps an emptied category list instead of recreating defaults", () => {
    saveAppData({ ...createInitialData(), categories: [] })
    const result = loadAppData()
    expect(result.status).toBe("ok")
    if (result.status === "ok") expect(result.data.categories).toEqual([])
  })

  it("reports unreadable data without touching it", () => {
    window.localStorage.setItem(STORAGE_KEY, "{not json")
    expect(loadAppData()).toEqual({ status: "unreadable" })
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe("{not json")
  })
})

describe("parseAppData", () => {
  it("rejects data from a newer app version", () => {
    expect(parseAppData(JSON.stringify({ schemaVersion: 99, initialized: true, categories: [] }))).toBeNull()
  })

  it("rejects categories with unknown colors or types", () => {
    const bad = { schemaVersion: 1, initialized: true, categories: [{ id: "1", name: "X", type: "expense", color: "#fff", parentId: null }] }
    expect(parseAppData(JSON.stringify(bad))).toBeNull()
  })
})
