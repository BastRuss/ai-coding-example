import { expect, test, type Page } from "@playwright/test"

const STORAGE_KEY = "budget-dashboard:data"

const DEFAULT_EXPENSE_MAINS = [
  "Abos",
  "Freizeit",
  "Gesundheit",
  "Kleidung",
  "Lebensmittel",
  "Mobilität",
  "Sonstiges",
  "Sparen",
  "Versicherungen",
  "Wohnen",
]
const DEFAULT_INCOME_MAINS = ["Gehalt", "Nebeneinkommen", "Sonstige Einnahmen"]

// ---------- helpers ----------

async function openCategories(page: Page) {
  await page.goto("/kategorien")
  await expect(page.getByRole("heading", { name: "Kategorien", level: 1 })).toBeVisible()
  // Wait until the data store has loaded (skeleton replaced by tabs).
  await expect(page.getByRole("tab", { name: "Ausgaben" })).toBeVisible()
}

function mainNames(page: Page, list: "Ausgabenkategorien" | "Einnahmenkategorien" = "Ausgabenkategorien") {
  return page.locator(`ul[aria-label="${list}"] > li > div span[title]`).allTextContents()
}

function subNames(page: Page, parent: string) {
  return page.getByRole("list", { name: `Unterkategorien von ${parent}` }).locator("span[title]").allTextContents()
}

async function openAction(page: Page, name: string, action: string, scope?: string) {
  const root = scope ? page.getByRole("list", { name: `Unterkategorien von ${scope}` }) : page
  await root.getByRole("button", { name: `Aktionen für ${name}`, exact: true }).first().click()
  await page.getByRole("menuitem", { name: action }).click()
}

async function readStore(page: Page) {
  return page.evaluate((key) => JSON.parse(window.localStorage.getItem(key) ?? "null"), STORAGE_KEY)
}

async function seedStore(page: Page, data: unknown) {
  await page.evaluate(([key, value]) => window.localStorage.setItem(key, value), [STORAGE_KEY, JSON.stringify(data)] as const)
  await page.reload()
  await expect(page.getByRole("tab", { name: "Ausgaben" })).toBeVisible()
}

async function createMain(page: Page, name: string, options: { type?: "Ausgabe" | "Einnahme"; color?: string } = {}) {
  await page.getByRole("button", { name: "Kategorie anlegen" }).first().click()
  const dialog = page.getByRole("dialog")
  await dialog.getByLabel("Name").fill(name)
  if (options.type) await dialog.getByRole("radio", { name: options.type }).click()
  if (options.color) await dialog.getByRole("radio", { name: options.color, exact: true }).click()
  await dialog.getByRole("button", { name: "Speichern" }).click()
}

async function createSub(page: Page, parent: string, name: string) {
  await openAction(page, parent, "Unterkategorie anlegen")
  const dialog = page.getByRole("dialog")
  await dialog.getByLabel("Name").fill(name)
  await dialog.getByRole("button", { name: "Speichern" }).click()
  await expect(dialog).toBeHidden()
}

/** Tailwind background class of the color dot in front of a category name. */
async function dotClass(page: Page, name: string, scope?: string) {
  const root = scope ? page.getByRole("list", { name: `Unterkategorien von ${scope}` }) : page
  const row = root.locator("div", { has: page.locator(`span[title="${name}"]`) }).last()
  const cls = (await row.locator("span[aria-hidden]").first().getAttribute("class")) ?? ""
  return cls.split(" ").find((c) => c.startsWith("bg-"))
}

// Fail any test that logs a browser error (e.g. hydration problems).
test.beforeEach(async ({ page }) => {
  page.on("pageerror", (error) => {
    throw error
  })
})

// ---------- Erststart & Standardkategorien ----------

test.describe("Erststart & Standardkategorien", () => {
  test("Erster Start legt alle Standardkategorien mit Typ und Farbe an", async ({ page }) => {
    await openCategories(page)
    expect(await mainNames(page)).toEqual(DEFAULT_EXPENSE_MAINS)
    expect(await subNames(page, "Wohnen")).toEqual(["Internet", "Miete", "Strom"])
    expect(await subNames(page, "Mobilität")).toEqual(["Auto", "ÖPNV"])

    await page.getByRole("tab", { name: "Einnahmen" }).click()
    expect(await mainNames(page, "Einnahmenkategorien")).toEqual(DEFAULT_INCOME_MAINS)

    const store = await readStore(page)
    expect(store.initialized).toBe(true)
    for (const c of store.categories) {
      if (c.parentId === null) expect(c.color).not.toBeNull()
    }
  })

  test("Gelöschte Standardkategorien werden nach Neuladen nicht wieder angelegt", async ({ page }) => {
    await openCategories(page)
    await openAction(page, "Abos", "Löschen")
    await page.getByRole("alertdialog").getByRole("button", { name: "Löschen" }).click()
    await expect(page.getByRole("button", { name: "Aktionen für Abos" })).toHaveCount(0)

    await page.reload()
    await expect(page.getByRole("tab", { name: "Ausgaben" })).toBeVisible()
    expect(await mainNames(page)).not.toContain("Abos")
    expect(await mainNames(page)).toContain("Freizeit")
  })

  test("Ohne Kategorien wird ein Leerzustand mit Anlegen-Schaltfläche gezeigt", async ({ page }) => {
    await openCategories(page)
    await seedStore(page, { schemaVersion: 1, initialized: true, categories: [] })
    await expect(page.getByText("Noch keine Ausgabenkategorien")).toBeVisible()
    await page.getByRole("tab", { name: "Einnahmen" }).click()
    await expect(page.getByText("Noch keine Einnahmenkategorien")).toBeVisible()

    // The empty-state button creates a category of the shown type.
    await page.getByRole("tabpanel").getByRole("button", { name: "Kategorie anlegen" }).click()
    await page.getByRole("dialog").getByLabel("Name").fill("Gehalt")
    await page.getByRole("dialog").getByRole("button", { name: "Speichern" }).click()
    expect(await mainNames(page, "Einnahmenkategorien")).toEqual(["Gehalt"])
  })
})

// ---------- Anzeige ----------

test.describe("Anzeige", () => {
  test("Ausgaben und Einnahmen werden getrennt angezeigt", async ({ page }) => {
    await openCategories(page)
    expect(await mainNames(page)).not.toContain("Gehalt")
    await page.getByRole("tab", { name: "Einnahmen" }).click()
    const income = await mainNames(page, "Einnahmenkategorien")
    expect(income).toContain("Gehalt")
    expect(income).not.toContain("Wohnen")
  })

  test("Hauptkategorien alphabetisch, Unterkategorien eingerückt darunter", async ({ page }) => {
    await openCategories(page)
    await createMain(page, "Ärzte")
    await expect(page.getByRole("dialog")).toBeHidden()
    const names = await mainNames(page)
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "de")))
    expect(names.indexOf("Ärzte")).toBe(1) // Abos, Ärzte, Freizeit …

    const mainBox = await page.locator('span[title="Wohnen"]').boundingBox()
    const subBox = await page
      .getByRole("list", { name: "Unterkategorien von Wohnen" })
      .locator('span[title="Miete"]')
      .boundingBox()
    expect(subBox!.x).toBeGreaterThan(mainBox!.x)
    expect(subBox!.y).toBeGreaterThan(mainBox!.y)
  })

  test("Die Farbe ist neben dem Namen sichtbar", async ({ page }) => {
    await openCategories(page)
    const dot = page
      .locator("div", { has: page.locator('span[title="Lebensmittel"]') })
      .last()
      .locator("span[aria-hidden]")
      .first()
    await expect(dot).toBeVisible()
    const bg = await dot.evaluate((el) => getComputedStyle(el).backgroundColor)
    expect(bg).not.toBe("rgba(0, 0, 0, 0)")
  })

  test("Kategorien sind nach Neuladen unverändert vorhanden", async ({ page }) => {
    await openCategories(page)
    await createMain(page, "Urlaub", { color: "Türkis" })
    await expect(page.locator('span[title="Urlaub"]')).toBeVisible()
    const before = await readStore(page)
    await page.reload()
    await expect(page.locator('span[title="Urlaub"]')).toBeVisible()
    expect(await readStore(page)).toEqual(before)
  })
})

// ---------- Anlegen ----------

test.describe("Anlegen", () => {
  test("Neue Hauptkategorie erscheint sofort an der richtigen Stelle im passenden Bereich", async ({ page }) => {
    await openCategories(page)
    await createMain(page, "Haustier")
    await expect(page.getByText("Kategorie angelegt")).toBeVisible()
    const names = await mainNames(page)
    expect(names.indexOf("Haustier")).toBe(names.indexOf("Gesundheit") + 1)

    await page.getByRole("tab", { name: "Einnahmen" }).click()
    await createMain(page, "Zinsen")
    expect(await mainNames(page, "Einnahmenkategorien")).toContain("Zinsen")
    expect((await readStore(page)).categories.find((c: { name: string }) => c.name === "Zinsen").type).toBe("income")
  })

  test("Unterkategorie übernimmt den Typ der Hauptkategorie, Typfeld nicht wählbar", async ({ page }) => {
    await openCategories(page)
    await page.getByRole("tab", { name: "Einnahmen" }).click()
    await openAction(page, "Gehalt", "Unterkategorie anlegen")
    const dialog = page.getByRole("dialog")
    await expect(dialog.getByRole("radio", { name: "Ausgabe" })).toHaveCount(0)
    await expect(dialog.getByRole("radio", { name: "Einnahme" })).toHaveCount(0)
    await dialog.getByLabel("Name").fill("Bonus")
    await dialog.getByRole("button", { name: "Speichern" }).click()
    expect(await subNames(page, "Gehalt")).toEqual(["Bonus"])
    const bonus = (await readStore(page)).categories.find((c: { name: string }) => c.name === "Bonus")
    expect(bonus.type).toBe("income")
  })

  test("Unterkategorie ohne Farbwahl erhält die Farbe der Hauptkategorie", async ({ page }) => {
    await openCategories(page)
    await createSub(page, "Freizeit", "Kino")
    expect(await dotClass(page, "Kino", "Freizeit")).toBe(await dotClass(page, "Freizeit"))
    const kino = (await readStore(page)).categories.find((c: { name: string }) => c.name === "Kino")
    expect(kino.color).toBeNull()
  })

  test("Abbrechen speichert nichts", async ({ page }) => {
    await openCategories(page)
    const before = await readStore(page)
    await page.getByRole("button", { name: "Kategorie anlegen" }).click()
    await page.getByRole("dialog").getByLabel("Name").fill("Wird nicht gespeichert")
    await page.getByRole("dialog").getByRole("button", { name: "Abbrechen" }).click()
    await expect(page.getByRole("dialog")).toBeHidden()
    expect(await readStore(page)).toEqual(before)
    await expect(page.locator('span[title="Wird nicht gespeichert"]')).toHaveCount(0)
  })
})

// ---------- Validierung ----------

test.describe("Validierung", () => {
  test("Leerer Name oder nur Leerzeichen wird abgelehnt", async ({ page }) => {
    await openCategories(page)
    const before = await readStore(page)
    await page.getByRole("button", { name: "Kategorie anlegen" }).click()
    const dialog = page.getByRole("dialog")
    await dialog.getByRole("button", { name: "Speichern" }).click()
    await expect(dialog.getByText("Bitte einen Namen eingeben")).toBeVisible()
    await dialog.getByLabel("Name").fill("    ")
    await dialog.getByRole("button", { name: "Speichern" }).click()
    await expect(dialog.getByText("Bitte einen Namen eingeben")).toBeVisible()
    expect(await readStore(page)).toEqual(before)
  })

  test("Namen mit mehr als 40 Zeichen werden abgelehnt", async ({ page }) => {
    await openCategories(page)
    await page.getByRole("button", { name: "Kategorie anlegen" }).click()
    const dialog = page.getByRole("dialog")
    await dialog.getByLabel("Name").fill("x".repeat(41))
    await dialog.getByRole("button", { name: "Speichern" }).click()
    await expect(dialog.getByText("Der Name darf höchstens 40 Zeichen lang sein")).toBeVisible()
    await expect(dialog).toBeVisible()
  })

  test("Doppelte Hauptkategorie (Groß-/Kleinschreibung, Leerzeichen) wird abgelehnt", async ({ page }) => {
    await openCategories(page)
    await page.getByRole("button", { name: "Kategorie anlegen" }).click()
    const dialog = page.getByRole("dialog")
    await dialog.getByLabel("Name").fill("freizeit ")
    await dialog.getByRole("button", { name: "Speichern" }).click()
    await expect(dialog.getByText("Diese Kategorie existiert bereits")).toBeVisible()
  })

  test("Gleicher Unterkategorie-Name unter anderer Hauptkategorie ist erlaubt", async ({ page }) => {
    await openCategories(page)
    await createSub(page, "Freizeit", "Miete")
    expect(await subNames(page, "Freizeit")).toEqual(["Miete"])
    expect(await subNames(page, "Wohnen")).toContain("Miete")
  })

  test("Führende und nachgestellte Leerzeichen werden entfernt", async ({ page }) => {
    await openCategories(page)
    await createMain(page, "   Urlaub   ")
    await expect(page.locator('span[title="Urlaub"]')).toBeVisible()
    const names = (await readStore(page)).categories.map((c: { name: string }) => c.name)
    expect(names).toContain("Urlaub")
    expect(names).not.toContain("   Urlaub   ")
  })
})

// ---------- Bearbeiten ----------

test.describe("Bearbeiten", () => {
  test("Name und Farbe ändern wird sofort angezeigt", async ({ page }) => {
    await openCategories(page)
    await openAction(page, "Freizeit", "Bearbeiten")
    const dialog = page.getByRole("dialog")
    await expect(dialog.getByLabel("Name")).toHaveValue("Freizeit")
    await dialog.getByLabel("Name").fill("Hobbys")
    await dialog.getByRole("radio", { name: "Violett", exact: true }).click()
    await dialog.getByRole("button", { name: "Speichern" }).click()
    await expect(page.getByText("Kategorie gespeichert")).toBeVisible()
    await expect(page.locator('span[title="Freizeit"]')).toHaveCount(0)
    expect(await dotClass(page, "Hobbys")).toBe("bg-violet-600")
  })

  test("Unterkategorie verschieben bietet nur Hauptkategorien desselben Typs an", async ({ page }) => {
    await openCategories(page)
    await openAction(page, "Miete", "Bearbeiten", "Wohnen")
    const dialog = page.getByRole("dialog")
    await dialog.getByRole("combobox").click()
    const options = await page.getByRole("option").allTextContents()
    expect(options).toEqual(DEFAULT_EXPENSE_MAINS)
    expect(options).not.toContain("Gehalt")
    await page.getByRole("option", { name: "Freizeit" }).click()
    await dialog.getByRole("button", { name: "Speichern" }).click()
    await expect(dialog).toBeHidden()
    expect(await subNames(page, "Freizeit")).toEqual(["Miete"])
    expect(await subNames(page, "Wohnen")).toEqual(["Internet", "Strom"])
  })

  test("Verschieben zu einer Hauptkategorie mit gleichnamiger Unterkategorie wird abgelehnt", async ({ page }) => {
    await openCategories(page)
    await createSub(page, "Freizeit", "Strom")
    await openAction(page, "Strom", "Bearbeiten", "Wohnen")
    const dialog = page.getByRole("dialog")
    await dialog.getByRole("combobox").click()
    await page.getByRole("option", { name: "Freizeit" }).click()
    await dialog.getByRole("button", { name: "Speichern" }).click()
    await expect(dialog.getByText("Diese Kategorie existiert bereits")).toBeVisible()
    // The open dialog hides the page from the accessibility tree; close it before checking the list.
    await dialog.getByRole("button", { name: "Abbrechen" }).click()
    await expect(dialog).toBeHidden()
    expect(await subNames(page, "Wohnen")).toContain("Strom")
    expect(await subNames(page, "Freizeit")).toEqual(["Strom"])
  })

  test("Typwechsel einer unbenutzten Hauptkategorie verschiebt sie samt Unterkategorien", async ({ page }) => {
    await openCategories(page)
    await openAction(page, "Wohnen", "Bearbeiten")
    const dialog = page.getByRole("dialog")
    await expect(dialog.getByText("Unterkategorien wechseln den Typ mit.")).toBeVisible()
    await dialog.getByRole("radio", { name: "Einnahme" }).click()
    await dialog.getByRole("button", { name: "Speichern" }).click()
    await expect(dialog).toBeHidden()
    expect(await mainNames(page)).not.toContain("Wohnen")
    await page.getByRole("tab", { name: "Einnahmen" }).click()
    expect(await mainNames(page, "Einnahmenkategorien")).toContain("Wohnen")
    expect(await subNames(page, "Wohnen")).toEqual(["Internet", "Miete", "Strom"])
    const types = (await readStore(page)).categories
      .filter((c: { name: string }) => ["Wohnen", "Miete", "Strom", "Internet"].includes(c.name))
      .map((c: { type: string }) => c.type)
    expect(new Set(types)).toEqual(new Set(["income"]))
  })
})

// ---------- Löschen ----------

test.describe("Löschen", () => {
  test("Unbenutzte Kategorie ohne Unterkategorien: Bestätigung, dann entfernt", async ({ page }) => {
    await openCategories(page)
    await openAction(page, "Kleidung", "Löschen")
    const dialog = page.getByRole("alertdialog")
    await expect(dialog.getByText("„Kleidung“ löschen?")).toBeVisible()
    await expect(dialog.getByText("Diese Kategorie wird dauerhaft gelöscht.")).toBeVisible()
    await dialog.getByRole("button", { name: "Löschen" }).click()
    await expect(dialog).toBeHidden()
    expect(await mainNames(page)).not.toContain("Kleidung")
  })

  test("Hauptkategorie mit Unterkategorien: Dialog listet sie auf, alle werden gelöscht", async ({ page }) => {
    await openCategories(page)
    await openAction(page, "Wohnen", "Löschen")
    const dialog = page.getByRole("alertdialog")
    await expect(dialog.getByText("Diese Unterkategorien werden mitgelöscht:")).toBeVisible()
    expect(await dialog.getByRole("listitem").allTextContents()).toEqual(["Internet", "Miete", "Strom"])
    await dialog.getByRole("button", { name: "Löschen" }).click()
    await expect(dialog).toBeHidden()
    const names = (await readStore(page)).categories.map((c: { name: string }) => c.name)
    for (const n of ["Wohnen", "Internet", "Miete", "Strom"]) expect(names).not.toContain(n)
  })

  test("Unterkategorie löschen entfernt nur diese", async ({ page }) => {
    await openCategories(page)
    await openAction(page, "Strom", "Löschen", "Wohnen")
    await page.getByRole("alertdialog").getByRole("button", { name: "Löschen" }).click()
    expect(await subNames(page, "Wohnen")).toEqual(["Internet", "Miete"])
    expect(await mainNames(page)).toContain("Wohnen")
  })

  test("Abbrechen im Löschdialog lässt alles unverändert", async ({ page }) => {
    await openCategories(page)
    const before = await readStore(page)
    await openAction(page, "Wohnen", "Löschen")
    await page.getByRole("alertdialog").getByRole("button", { name: "Abbrechen" }).click()
    await expect(page.getByRole("alertdialog")).toBeHidden()
    expect(await readStore(page)).toEqual(before)
  })
})

// ---------- Speicherfehler & Edge Cases ----------

test.describe("Speicherfehler & Edge Cases", () => {
  test("Speicher voll: Fehlermeldung, vorheriger Stand bleibt sichtbar", async ({ page }) => {
    await openCategories(page)
    await page.evaluate(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException("Quota exceeded", "QuotaExceededError")
      }
    })
    await createMain(page, "Urlaub")
    await expect(page.getByText("Speichern fehlgeschlagen")).toBeVisible()
    await expect(page.getByRole("dialog")).toBeVisible() // input is kept
    await page.getByRole("dialog").getByRole("button", { name: "Abbrechen" }).click()
    await expect(page.locator('span[title="Urlaub"]')).toHaveCount(0)
  })

  test("Speicher nicht verfügbar: Warnhinweis und Standardkategorien für die Sitzung", async ({ page }) => {
    await page.addInitScript(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException("blocked", "SecurityError")
      }
    })
    await openCategories(page)
    await expect(page.getByText("Daten werden nicht gespeichert")).toBeVisible()
    expect(await mainNames(page)).toEqual(DEFAULT_EXPENSE_MAINS)
    await createMain(page, "Urlaub")
    await expect(page.locator('span[title="Urlaub"]')).toBeVisible()
  })

  test("Unlesbare gespeicherte Daten werden nicht überschrieben", async ({ page }) => {
    await page.addInitScript((key) => {
      if (!window.sessionStorage.getItem("seeded")) {
        window.localStorage.setItem(key, "{kaputt")
        window.sessionStorage.setItem("seeded", "1")
      }
    }, STORAGE_KEY)
    await openCategories(page)
    await expect(page.getByText("Gespeicherte Daten konnten nicht gelesen werden")).toBeVisible()
    await createMain(page, "Urlaub")
    await expect(page.locator('span[title="Urlaub"]')).toBeVisible()
    expect(await page.evaluate((key) => window.localStorage.getItem(key), STORAGE_KEY)).toBe("{kaputt")
  })

  test("Zwei Tabs: Änderungen erscheinen im anderen Tab", async ({ page, context }) => {
    await openCategories(page)
    const other = await context.newPage()
    await openCategories(other)
    await createMain(page, "Urlaub")
    await expect(page.locator('span[title="Urlaub"]')).toBeVisible()
    await expect(other.locator('span[title="Urlaub"]')).toBeVisible()
  })

  test("Farbänderung der Hauptkategorie wirkt auf erbende, nicht auf eigene Farben", async ({ page }) => {
    await openCategories(page)
    // Give "Strom" its own color first.
    await openAction(page, "Strom", "Bearbeiten", "Wohnen")
    await page.getByRole("dialog").getByRole("radio", { name: "Gelb", exact: true }).click()
    await page.getByRole("dialog").getByRole("button", { name: "Speichern" }).click()
    await expect(page.getByRole("dialog")).toBeHidden()

    await openAction(page, "Wohnen", "Bearbeiten")
    await page.getByRole("dialog").getByRole("radio", { name: "Rot", exact: true }).click()
    await page.getByRole("dialog").getByRole("button", { name: "Speichern" }).click()
    await expect(page.getByRole("dialog")).toBeHidden()

    expect(await dotClass(page, "Miete", "Wohnen")).toBe("bg-red-500")
    expect(await dotClass(page, "Strom", "Wohnen")).toBe("bg-yellow-400")
  })

  test("Lange Namen (40 Zeichen) sprengen das Layout nicht", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 })
    await openCategories(page)
    const longName = "Sehr langer Kategoriename für den Test!!"
    expect(longName).toHaveLength(40)
    await createMain(page, longName)
    await expect(page.locator(`span[title="${longName}"]`)).toBeVisible()
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(0)
  })

  test("HTML im Namen wird als Text angezeigt (kein XSS)", async ({ page }) => {
    let dialogFired = false
    page.on("dialog", async (d) => {
      dialogFired = true
      await d.dismiss()
    })
    await openCategories(page)
    const payload = `<img src=x onerror=alert(1)>`
    await createMain(page, payload)
    await expect(page.locator(`span[title="${payload}"]`)).toHaveText(payload)
    await openAction(page, payload, "Löschen")
    await expect(page.getByRole("alertdialog").getByText(`„${payload}“ löschen?`)).toBeVisible()
    expect(dialogFired).toBe(false)
    expect(await page.locator("img[src=x]").count()).toBe(0)
  })

  test("Mobil: Navigation über das Menü erreichbar", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 })
    await openCategories(page)
    await page.getByRole("button", { name: "Navigation ein-/ausblenden" }).click()
    await expect(page.getByRole("link", { name: "Kategorien" })).toBeVisible()
  })

  test("Startseite leitet auf Kategorien weiter", async ({ page }) => {
    await page.goto("/")
    await expect(page).toHaveURL(/\/kategorien$/)
  })
})
