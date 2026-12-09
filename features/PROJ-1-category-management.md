# PROJ-1: Category Management

## Status: Deployed
**Created:** 2026-12-09
**Last Updated:** 2026-12-09

## Dependencies
- None (foundation feature)
- Required by: PROJ-2 (Transaction Management), PROJ-3 (Monthly Budget Planning), PROJ-6 (Categorization Rules), PROJ-7 (Data Backup)

## Overview
Users manage the categories that income and expenses are grouped into. Categories have two levels: main categories and optional subcategories. Each category has a name, a type (income or expense) and a color. On first start, a German default set is created so the app is usable immediately.

## User Stories
- As a user, I want a sensible German set of categories on first start so that I can begin entering transactions and budgets without setup work.
- As a user, I want to create my own main categories and subcategories so that the structure matches how I think about my money.
- As a user, I want to rename a category, change its color, or move a subcategory to another main category so that I can adjust my structure over time.
- As a user, I want to delete a category and choose what happens to its transactions so that I don't lose or silently corrupt data.
- As a user, I want expense and income categories shown separately and sorted alphabetically so that I can find a category quickly.
- As a user, I want to see each category's color so that I recognize it on the dashboard and in charts later.

## Category Model (product-level)
| Attribute | Main category | Subcategory |
|---|---|---|
| Name | Required, 1–40 chars | Required, 1–40 chars |
| Type (Ausgabe/Einnahme) | Chosen by user | Always inherited from its main category |
| Color | Chosen from a fixed palette | Defaults to the main category's color; can be changed |
| Parent | — | Exactly one main category of the same type |

- Only two levels. A subcategory cannot have subcategories.
- Transactions and budgets can be assigned to either level (used by PROJ-2 and PROJ-3). A main category's total includes its own transactions plus those of its subcategories.
- **"Unkategorisiert"** is a fixed system fallback. It is not a regular category: it can't be edited, deleted, used as a parent, or budgeted, and it doesn't appear in the category management list.

## Default Set (created automatically on first start)
**Ausgaben**
- Wohnen › Miete, Strom, Internet
- Lebensmittel
- Mobilität › ÖPNV, Auto
- Versicherungen
- Freizeit
- Gesundheit
- Kleidung
- Abos
- Sparen
- Sonstiges

**Einnahmen**
- Gehalt
- Nebeneinkommen
- Sonstige Einnahmen

Each default main category gets a distinct color from the palette. Every default category behaves like a user-created one (editable and deletable).

## Out of Scope
- Icons for categories (decided against for the MVP)
- More than two levels of nesting
- Manual or drag-and-drop ordering (lists are alphabetical)
- Archiving or hiding categories (deletion with reassignment is used instead)
- Free color input (hex or color wheel); only the fixed palette is offered
- Turning a main category into a subcategory or vice versa
- Merging two categories into one (possible indirectly: delete one and reassign to the other)
- Choosing an alternative default set, or restoring the defaults after editing them
- Assigning transactions to categories (PROJ-2), setting budgets (PROJ-3), creating rules (PROJ-6)
- Backup and restore of categories (PROJ-7)
- English labels (the PRD sets the UI language to German)

## Acceptance Criteria

**Format:** Angenommen [Vorbedingung] / Wenn [Aktion] / Dann [Ergebnis]

### Erststart & Standardkategorien
- [ ] Angenommen der Nutzer öffnet die App zum ersten Mal (keine gespeicherten Daten), wenn die App geladen ist, dann existieren alle Standardkategorien aus dem Abschnitt „Default Set" mit korrektem Typ und Farbe
- [ ] Angenommen der Nutzer hat Standardkategorien gelöscht oder geändert, wenn er die App neu lädt, dann werden die Standardkategorien nicht erneut angelegt und seine Änderungen bleiben erhalten
- [ ] Angenommen der Nutzer hat alle Kategorien gelöscht, wenn er die Kategorienverwaltung öffnet, dann sieht er einen Leerzustand mit Hinweistext und einer Schaltfläche „Kategorie anlegen"

### Anzeige
- [ ] Angenommen Kategorien existieren, wenn der Nutzer die Kategorienverwaltung öffnet, dann werden Ausgaben- und Einnahmenkategorien in getrennten Bereichen angezeigt
- [ ] Angenommen Kategorien existieren, wenn die Liste angezeigt wird, dann sind Hauptkategorien alphabetisch sortiert und ihre Unterkategorien jeweils alphabetisch darunter eingerückt
- [ ] Angenommen eine Kategorie hat eine Farbe, wenn die Liste angezeigt wird, dann ist die Farbe neben dem Namen sichtbar
- [ ] Angenommen die Daten wurden gespeichert, wenn der Nutzer die Seite neu lädt, dann sind alle Kategorien unverändert vorhanden

### Anlegen
- [ ] Angenommen der Nutzer ist in der Kategorienverwaltung, wenn er eine Hauptkategorie mit gültigem Namen, Typ und Farbe anlegt, dann erscheint sie sofort an der alphabetisch richtigen Stelle im passenden Bereich
- [ ] Angenommen eine Hauptkategorie existiert, wenn der Nutzer darunter eine Unterkategorie anlegt, dann übernimmt diese automatisch den Typ der Hauptkategorie und das Typfeld ist nicht wählbar
- [ ] Angenommen der Nutzer legt eine Unterkategorie an, wenn er keine Farbe wählt, dann erhält sie die Farbe ihrer Hauptkategorie
- [ ] Angenommen der Nutzer legt eine Kategorie an, wenn er „Abbrechen" wählt, dann wird nichts gespeichert

### Validierung
- [ ] Angenommen der Nutzer legt eine Kategorie an oder bearbeitet sie, wenn der Name leer ist oder nur aus Leerzeichen besteht, dann wird „Bitte einen Namen eingeben" angezeigt und nicht gespeichert
- [ ] Angenommen der Nutzer gibt einen Namen mit mehr als 40 Zeichen ein, wenn er speichern will, dann wird eine Fehlermeldung zur maximalen Länge angezeigt und nicht gespeichert
- [ ] Angenommen eine Hauptkategorie „Freizeit" existiert, wenn der Nutzer eine weitere Hauptkategorie „freizeit " anlegt, dann wird „Diese Kategorie existiert bereits" angezeigt und nicht gespeichert (Vergleich ohne Groß-/Kleinschreibung, nach Entfernen führender/nachgestellter Leerzeichen)
- [ ] Angenommen „Wohnen › Sonstiges" existiert, wenn der Nutzer „Freizeit › Sonstiges" anlegt, dann wird die Unterkategorie gespeichert (Eindeutigkeit gilt nur innerhalb derselben Ebene bzw. derselben Hauptkategorie)
- [ ] Angenommen der Nutzer gibt einen Namen mit führenden/nachgestellten Leerzeichen ein, wenn er speichert, dann wird der Name ohne diese Leerzeichen gespeichert

### Bearbeiten
- [ ] Angenommen eine Kategorie existiert, wenn der Nutzer Name oder Farbe ändert und speichert, dann wird die Änderung sofort überall in der Liste angezeigt
- [ ] Angenommen eine Unterkategorie existiert, wenn der Nutzer im Bearbeitungsformular eine andere Hauptkategorie wählt, dann werden nur Hauptkategorien desselben Typs zur Auswahl angeboten und die Unterkategorie erscheint nach dem Speichern unter der neuen Hauptkategorie
- [ ] Angenommen unter der Ziel-Hauptkategorie existiert bereits eine Unterkategorie mit gleichem Namen, wenn der Nutzer die Unterkategorie dorthin verschieben will, dann wird „Diese Kategorie existiert bereits" angezeigt und nicht gespeichert
- [ ] Angenommen eine Hauptkategorie und ihre Unterkategorien werden von keiner Transaktion, keinem Budget und keiner Regel verwendet, wenn der Nutzer den Typ ändert, dann wechseln Hauptkategorie und alle Unterkategorien in den anderen Bereich
- [ ] Angenommen eine Hauptkategorie oder eine ihrer Unterkategorien wird verwendet, wenn der Nutzer das Bearbeitungsformular öffnet, dann ist das Typfeld gesperrt und ein Hinweis erklärt, warum

### Löschen
- [ ] Angenommen eine Kategorie wird nicht verwendet und hat keine Unterkategorien, wenn der Nutzer auf „Löschen" klickt, dann erscheint ein Bestätigungsdialog und nach Bestätigung ist die Kategorie entfernt
- [ ] Angenommen eine Kategorie wird verwendet, wenn der Nutzer auf „Löschen" klickt, dann zeigt der Dialog die Anzahl betroffener Transaktionen, Budgets und Regeln an
- [ ] Angenommen der Löschdialog für eine verwendete Kategorie ist offen, wenn der Nutzer eine Ersatzkategorie desselben Typs wählt und bestätigt, dann werden alle betroffenen Transaktionen der Ersatzkategorie zugeordnet und die Kategorie entfernt
- [ ] Angenommen der Löschdialog für eine verwendete Kategorie ist offen, wenn der Nutzer keine Ersatzkategorie wählt und bestätigt, dann werden alle betroffenen Transaktionen „Unkategorisiert"
- [ ] Angenommen eine verwendete Kategorie wird gelöscht, wenn der Vorgang abgeschlossen ist, dann sind die zugehörigen Budgets und Regeln entfernt
- [ ] Angenommen eine Hauptkategorie hat Unterkategorien, wenn der Nutzer sie löschen will, dann listet der Dialog alle Unterkategorien auf, die mitgelöscht werden, und die Ersatzwahl gilt für die Transaktionen aller betroffenen Kategorien
- [ ] Angenommen der Löschdialog ist offen, wenn die Liste der Ersatzkategorien angezeigt wird, dann enthält sie weder die zu löschende Kategorie noch ihre Unterkategorien
- [ ] Angenommen der Löschdialog ist offen, wenn der Nutzer „Abbrechen" wählt, dann bleiben Kategorie, Transaktionen, Budgets und Regeln unverändert

### Speicherfehler
- [ ] Angenommen der Browser-Speicher ist voll oder nicht verfügbar, wenn der Nutzer eine Änderung speichert, dann wird eine verständliche Fehlermeldung angezeigt und der vorherige Stand bleibt sichtbar

## Edge Cases
- **First start with storage unavailable** (e.g. private mode that blocks storage): show a notice that data can't be saved; the default set is still shown for the session.
- **All categories deleted:** an empty state appears; transactions can still be entered as "Unkategorisiert" (handled in PROJ-2).
- **Delete with only one category of that type left:** the replacement list is empty; the only option is "Unkategorisiert".
- **Two browser tabs open:** a change made in one tab must not be silently overwritten by an older state from the other tab. Last write wins is acceptable, but the other tab should show current data after a reload.
- **Name that differs only in case or spacing** ("Lebensmittel" vs. "lebensmittel "): treated as a duplicate.
- **Long names (40 characters):** displayed without breaking the layout (truncated with the full name in a tooltip, or wrapped).
- **Moving a subcategory** keeps all its transactions and budgets; the old main category's totals shrink and the new one's grow.
- **Deleting a subcategory** only affects that subcategory's own transactions, not those assigned directly to its main category.
- **Changing a main category's color** does not change subcategories that have their own color; subcategories that still use the inherited default follow the new color.
- **Before PROJ-2, PROJ-3 and PROJ-6 exist,** usage counts are always zero; the type field is never locked and deletion needs no reassignment.

## Technical Requirements (optional)
- Data is stored only in the browser (no backend), as defined in the PRD.
- Works in current Chrome, Firefox, Safari and Edge, on desktop and mobile.
- Changes are visible immediately, without reloading the page.
- All UI text is in German.
- Colors in the palette must be distinguishable from each other and readable in light and dark mode.

## Open Questions
- [x] How many colors should the fixed palette have? → 12 named colors (see Tech Design)
- [x] Should there be an upper limit on the number of categories? → No hard limit; storage use is negligible (a few KB even for hundreds of categories)
- [x] Where does category management sit in the navigation? → Its own page "Kategorien" in a shared app sidebar (see Tech Design)
- [ ] Exact color values of the 12-color palette (light and dark mode) need a visual check during /frontend

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Attributes: name, type, color (no icon) | Color helps recognition on the dashboard and in charts; icons add effort and choices with little MVP value | 2026-12-09 |
| Two levels (main and subcategories) | User wants finer detail (e.g. Wohnen › Strom) without giving up overview | 2026-12-09 |
| Transactions and budgets can use either level | Subcategories stay optional; users aren't forced to create filler subcategories | 2026-12-09 |
| Subcategories inherit type; color defaults to the parent's but is changeable | Prevents mixed income/expense groups; still allows visual distinction | 2026-12-09 |
| Deleting a used category: choose a replacement, else "Unkategorisiert"; its budgets and rules are removed | No silent data loss, and no archive concept to maintain | 2026-12-09 |
| Deleting a main category deletes its subcategories, with one replacement choice for all | One clear action instead of several clean-up steps | 2026-12-09 |
| German default set with main categories and a few subcategories, created automatically | App is usable immediately; fits the German target users | 2026-12-09 |
| Names required, trimmed, max 40 chars, unique (ignoring case) within the same level or parent | Avoids confusing pickers while allowing common names like "Sonstiges" under different parents | 2026-12-09 |
| Alphabetical sorting; subcategories can be moved via the edit form, within the same type | Low effort; covers the main restructuring need without drag-and-drop | 2026-12-09 |
| Type change only while the category and its subcategories are unused | Prevents historical totals from silently changing direction | 2026-12-09 |
| "Unkategorisiert" is a fixed system fallback, not a regular category | Gives deleted-category transactions a safe home that can't be broken | 2026-12-09 |

### Technical Decisions
<!-- Added by /architecture -->
| Decision | Rationale | Date |
|----------|-----------|------|
| Browser storage (localStorage), no server | Set in the PRD: private, free, no accounts. Category data is tiny | 2026-12-09 |
| One shared, versioned "data store" for all app data, not one storage key per feature | Delete-with-reassignment must change categories, transactions, budgets and rules in one step; PROJ-7 backup needs one consistent snapshot; the version number allows later data migrations | 2026-12-09 |
| App-wide state container (React Context) wrapping all pages | Every later feature (transactions, budgets, dashboard) needs the categories; changes appear everywhere instantly without reloads | 2026-12-09 |
| Sync between open tabs via the browser's storage-change signal | Covers the two-tabs edge case: the other tab picks up the new data automatically instead of overwriting it with an old copy | 2026-12-09 |
| Colors stored as palette names (e.g. "blue"), not color codes | The same name can show a lighter or darker shade in dark mode; the palette can be tuned later without migrating data | 2026-12-09 |
| Subcategory color "inherit" stored as "no own color" | Matches the spec: inheriting subcategories follow a later color change of their main category | 2026-12-09 |
| "Unkategorisiert" is not stored as a category; it means "no category assigned" | It can't be edited or deleted by accident and needs no special cases in the category list | 2026-12-09 |
| A "first start done" marker in storage | Ensures default categories are created only once, even if the user later deletes all of them | 2026-12-09 |
| Usage counts come from a shared lookup that later features plug into | PROJ-1 can be built now (counts are 0); PROJ-2, PROJ-3 and PROJ-6 add their data without changing category management | 2026-12-09 |
| Form validation with Zod + react-hook-form (already installed) | Project standard; one set of rules for errors in the form and checks before saving | 2026-12-09 |
| No new packages | Everything needed (UI components, icons, forms, toasts) is already in the template | 2026-12-09 |
| App shell with sidebar navigation; categories at "/kategorien"; page language set to German | Later features (Transaktionen, Budgets, Dashboard, Import) get their own sidebar entries; the shadcn sidebar is already installed | 2026-12-09 |
| Security headers (X-Frame-Options, X-Content-Type-Options, Referrer-Policy, HSTS) in `next.config.ts`; no Content-Security-Policy yet | Standard protection from docs/production/security-headers.md. A CSP needs careful testing (Next.js inline scripts) and can follow later in report-only mode | 2026-12-09 |
| No error tracking (Sentry skipped) | Sentry would send error reports (URLs, browser info, stack traces) to a third party, which goes against the PRD promise that no data leaves the device. Vercel's logs cover build and server errors | 2026-12-09 |
| Hosting on Vercel (Hobby), auto-deploy from GitHub `main`, no environment variables | Static app with no backend; the template's Supabase keys are not used | 2026-12-09 |

---
<!-- Sections below are added by subsequent skills -->

## Tech Design (Solution Architect)

### Overview
PROJ-1 is frontend-only. All data stays in the user's browser. This feature also lays two foundations that later features reuse:
1. **The app shell:** a sidebar layout with navigation, which every later page sits in.
2. **The shared data store:** one place that loads, saves and versions all app data (categories now; transactions, budgets and rules later).

### A) Component Structure

```
App Shell (wraps every page)
+-- Sidebar Navigation
|   +-- "Kategorien" (active)          <- later: Dashboard, Transaktionen, Budgets, Import, Backup
+-- Data Store Provider                <- loads data once, saves every change, syncs open tabs
+-- Toast area                         <- success / error messages (e.g. "Speichern fehlgeschlagen")

Kategorien Page (/kategorien)
+-- Page header: title + "Kategorie anlegen" button
+-- Storage warning banner             <- only if browser storage is unavailable
+-- Tabs or two sections: "Ausgaben" | "Einnahmen"
|   +-- Category List (alphabetical)
|   |   +-- Main Category Row
|   |   |   +-- color dot, name (long names truncated, tooltip shows full name)
|   |   |   +-- actions menu: Bearbeiten, Unterkategorie anlegen, Löschen
|   |   |   +-- Subcategory Rows (indented, alphabetical)
|   |   |       +-- color dot, name, actions menu: Bearbeiten, Löschen
|   +-- Empty State                    <- "Noch keine Kategorien" + "Kategorie anlegen"
+-- Category Form Dialog (create + edit)
|   +-- Name field (max 40, live error messages)
|   +-- Type choice (Ausgabe / Einnahme) <- hidden for subcategories, locked with a note when in use
|   +-- Main category picker            <- subcategories only; same type only
|   +-- Color picker (12 swatches; subcategories also offer "wie Hauptkategorie")
|   +-- Speichern / Abbrechen
+-- Delete Dialog
    +-- Simple confirmation             <- unused, no subcategories
    +-- Extended version                <- in use or has subcategories
        +-- list of subcategories deleted with it
        +-- counts: X Transaktionen, Y Budgets, Z Regeln
        +-- replacement picker (same type, excluding the deleted ones) or "Unkategorisiert"
        +-- Löschen / Abbrechen
```

**shadcn/ui components used (all already installed):** Sidebar, Card, Tabs, Button, Dialog, Alert Dialog, Form, Input, Label, Radio Group, Select, Dropdown Menu, Tooltip, Badge, Alert, Sonner (toasts).

**New custom pieces:** Color Swatch Picker (small grid of 12 round buttons), Category List Row, and the Delete Dialog logic. No shadcn component is recreated.

### B) Data Model (plain language)

**Each category has:**
- Unique ID (generated by the browser)
- Name (1–40 characters, stored trimmed)
- Type: Ausgabe or Einnahme (for subcategories, always equal to the main category's type)
- Color: one of 12 palette names. Subcategories may also have "no own color", meaning they use the main category's color.
- Parent: empty for main categories; the main category's ID for subcategories
- Created and last-changed timestamps

**Shared data store (one storage entry in the browser):**
- Schema version (starts at 1; lets later versions upgrade old data safely)
- "First start done" marker
- Categories list
- Later features add: transactions (PROJ-2), budgets (PROJ-3), rules and CSV mappings (PROJ-5/6)

**"Unkategorisiert"** is not a stored category. A transaction without a category ID is shown as "Unkategorisiert".

**Color palette (12 names):** Rot, Orange, Bernstein, Gelb, Limette, Grün, Türkis, Cyan, Blau, Indigo, Violett, Pink. Each has a shade for light mode and one for dark mode. The exact values are checked in /frontend.

**Usage lookup:** a single shared question, "how many transactions, budgets and rules use these categories?". PROJ-1 answers 0 for everything. PROJ-2, PROJ-3 and PROJ-6 add their counts later. The same applies to "reassign or remove": delete-with-reassignment calls each feature's part, and the whole change is saved in one step, so the data is never left half-updated.

### C) Key Flows

**First start:** the store finds no saved data, creates the default set, sets the "first start done" marker and saves. On later starts, saved data is loaded and the defaults are never recreated.

**Save:** every change updates the screen immediately and writes the whole store to the browser storage. If writing fails (storage full or blocked), the change is undone on screen and an error toast appears.

**Two tabs:** when another tab saves, this tab receives the browser's storage-change signal and reloads its data.

**Storage unavailable** (e.g. strict private mode): the app runs with the defaults in memory and shows a warning banner that changes won't be kept.

### D) Tech Decisions (summary for the PM)
- **No server:** your data never leaves the device, there are no running costs, and nothing needs to be set up. The trade-off, losing data if the browser is cleared, is covered by the backup feature (PROJ-7).
- **One shared data store from day one:** deleting a category touches transactions, budgets and rules at the same time, and the backup needs everything in one file. Building that store now avoids a rebuild later.
- **Colors saved by name:** dark mode and later palette tweaks work without touching saved data.
- **Built for later features:** usage counts and reassignment are designed as plug-in points, so PROJ-2, PROJ-3 and PROJ-6 extend PROJ-1 instead of changing it.

### E) Dependencies
- No new packages. Uses what is already installed: shadcn/ui (Radix), lucide-react (icons), react-hook-form + Zod (forms and validation), sonner (toasts).

### F) Testing Notes
- **Unit tests (Vitest):** the data store (load, save, first-start defaults, version, save failure), name validation (trim, length, uniqueness per level, case), and delete-with-reassignment rules.
- **E2E (Playwright):** first start shows defaults, create/edit/move/delete flows, persistence after reload, and the mobile layout.

## Implementation Notes (Frontend)
_Added by /frontend on 2026-12-09_

**What was built**
- **App shell:** `src/components/app-shell.tsx`, `app-sidebar.tsx` and `providers.tsx`. Sidebar with a "Kategorien" entry (it becomes a sheet on mobile), a theme provider (light/dark follows the system setting), and a toast area. `<html lang="de">`. The start page `/` redirects to `/kategorien` until the dashboard (PROJ-4) exists.
- **Data store:** `src/lib/data-store/` (pure logic, unit-tested) and `src/components/data-store-provider.tsx` (React Context).
  - One storage key, `budget-dashboard:data`, with `schemaVersion: 1`, an `initialized` marker and `categories`.
  - `update(change)` saves first and only then shows the change. If saving fails, an error toast appears and nothing changes on screen.
  - Other tabs pick up changes through the browser's `storage` event.
- **Plug-in point for later features:** `CATEGORY_USAGE_HANDLERS` in `src/lib/data-store/category-usage.ts`. PROJ-2, PROJ-3 and PROJ-6 each add one handler (`count` + `onDelete`). The list is empty for now, so usage is always 0.
- **Category logic:** `src/lib/data-store/category-rules.ts`. Validation, alphabetical tree with German collation (Ä sorts with A), color inheritance, create/update/move/type change, and delete with replacement.
- **UI:** `src/components/categories/`. Page with Ausgaben/Einnahmen tabs, list with an actions menu per row, form dialog (create main or sub, edit, move, color picker with "Wie Hauptkategorie"), delete dialog (simple or extended with subcategory list, usage counts and replacement picker), loading skeleton, per-tab empty state, and warning banners.
- **Route:** `src/app/kategorien/page.tsx`.

**Deviations / additions to the spec**
- **Unreadable stored data:** a fourth storage state beyond the spec's edge cases. This covers corrupted data or data saved by a newer app version. The app shows a red banner, works from defaults in memory, and never overwrites the stored data.
- **Main category names are unique across both types:** "Gehalt" can't exist as both an expense and an income main category. This follows the spec wording ("unique among main categories") and avoids look-alike entries in pickers.
- **Name field:** accepts up to 60 typed characters, so the "max 40" error message can be shown, as the spec's acceptance criterion requires. A live counter shows the length.
- **Delete dialog without usage:** if the category is unused but has subcategories, the dialog lists the subcategories but shows no replacement picker, since there is nothing to move.

**Tooling changes**
- `tailwind.config.ts`: `src/lib/**` added to the Tailwind content paths, because the palette class names live there.
- `src/test/setup.ts`: an in-memory `localStorage`/`sessionStorage` for tests. Node 25+ has its own global `localStorage`, which hides jsdom's and is undefined without a storage file.

**Verification**
- `npm test`: 32 unit tests pass (`category-rules.test.ts`, `storage.test.ts`).
- `npm run build`: passes, including the TypeScript check.
- ESLint (run with a temporary flat config): no findings in the new code. The template's lint setup itself is broken, which was already the case before this feature: `next lint` no longer exists in Next 16, and `.eslintrc.json` isn't read by ESLint 9. There is also one existing error in the shadcn file `ui/sidebar.tsx` (`Math.random` in `SidebarMenuSkeleton`, unused).
- No E2E tests written yet; planned for /qa.

## QA Test Results

**Tested:** 2026-12-09
**App URL:** http://localhost:3000/kategorien
**Tester:** QA Engineer (AI)
**Code under test:** uncommitted working tree on `main` (frontend not yet committed)

### Test Setup
- **Unit tests (Vitest):** 32/32 pass (`src/lib/data-store/category-rules.test.ts`, `storage.test.ts`)
- **E2E tests (Playwright):** `tests/PROJ-1-category-management.spec.ts`, 33 tests. **66/66 pass** across 2 runs:
  - Desktop Edge, 1440×900
  - Mobile Pixel 7 viewport with touch, 412px wide (one test also checks 375px)
- **Browser note:** Playwright's own browsers could not be installed on this PC; unpacking stalled twice, probably because of antivirus. The suite was therefore run against the system-installed **Microsoft Edge** (Chromium-based) via a temporary config. Firefox and real Safari/WebKit (the repo config's "Mobile Safari" project) were **not tested**.
- Every E2E test fails if the page throws a JavaScript error (catches hydration problems).

### Acceptance Criteria Status

#### AC Erststart & Standardkategorien (3/3)
- [x] First start creates the full German default set with types and colors
- [x] Deleted defaults are not recreated after reload
- [x] With no categories, each tab shows an empty state with "Kategorie anlegen", which creates a category of that tab's type

#### AC Anzeige (4/4)
- [x] Ausgaben and Einnahmen shown separately (tabs)
- [x] Main categories alphabetical (German collation: "Ärzte" after "Abos"); subcategories indented and alphabetical below
- [x] Color dot visible next to each name
- [x] Data unchanged after reload

#### AC Anlegen (4/4)
- [x] New main category appears immediately in the right place and section
- [x] Subcategory inherits type; no type field is shown
- [x] Subcategory without a chosen color uses the main category's color
- [x] "Abbrechen" saves nothing

#### AC Validierung (5/5)
- [x] Empty or whitespace-only name → "Bitte einen Namen eingeben"
- [x] More than 40 characters → length error, not saved
- [x] "freizeit " as a duplicate of "Freizeit" → "Diese Kategorie existiert bereits"
- [x] The same subcategory name under a different main category is allowed
- [x] Leading and trailing spaces are removed

#### AC Bearbeiten (4/5, 1 deferred)
- [x] Name and color changes shown immediately
- [x] Moving a subcategory offers only main categories of the same type
- [x] Moving to a main category with a same-named subcategory is refused
- [x] Type change of an unused main category moves it together with its subcategories
- [ ] DEFERRED: Type field locked when the category is in use. This can't be tested until PROJ-2, PROJ-3 or PROJ-6 create usage. The lock logic exists, but no test covers it.

#### AC Löschen (3/8, 5 deferred)
- [x] Unused category without subcategories: confirmation, then removed
- [x] Main category with subcategories: dialog lists them, all are deleted. The "replacement applies to all" part is deferred.
- [x] "Abbrechen" leaves everything unchanged
- [ ] DEFERRED: Dialog shows counts of affected transactions, budgets and rules
- [ ] DEFERRED: Chosen replacement receives the transactions
- [ ] DEFERRED: No replacement → transactions become "Unkategorisiert"
- [ ] DEFERRED: Budgets and rules of deleted categories are removed
- [ ] DEFERRED: Replacement list excludes the deleted category and its subcategories. The list logic is unit-tested (`getReplacementCandidates`), but the dialog only shows it when usage > 0.

The deferred criteria all depend on usage data, which doesn't exist until PROJ-2, PROJ-3 and PROJ-6 add their handlers. A unit test confirms that deletion passes all affected ids and the replacement to the handlers. **Re-test them in the QA of PROJ-2.**

#### AC Speicherfehler (1/1)
- [x] Storage full on save → "Speichern fehlgeschlagen" toast; the dialog stays open with the input; the list is unchanged

### Edge Cases Status
- [x] **EC-1:** Storage unavailable at start → warning banner, defaults usable for the session
- [x] **EC-2:** All categories deleted → empty state. "Unkategorisiert" in transactions belongs to PROJ-2.
- [x] **EC-3:** Only one category of a type left → no replacement candidates (unit test). The dialog part is deferred, as above.
- [x] **EC-4:** Two tabs → a change in one tab appears in the other without reload
- [x] **EC-5:** Names differing only in case or spacing are treated as duplicates
- [x] **EC-6:** 40-character name at 375px → truncated, no horizontal scrolling
- [ ] **EC-7:** Moving a subcategory keeps its transactions and budgets. DEFERRED to PROJ-2/PROJ-3.
- [x] **EC-8:** Deleting a subcategory removes only that subcategory
- [x] **EC-9:** Main category color change → inheriting subcategories follow; subcategories with their own color keep it
- [x] **EC-10:** Before PROJ-2, PROJ-3 and PROJ-6, usage is always 0; type never locked; no replacement step
- [x] **Extra:** Corrupted stored data → red banner; the stored value stays untouched after edits
- [x] **Extra:** `/` redirects to `/kategorien`
- [x] **Extra:** Mobile: the sidebar opens as a slide-out menu via the header button

### Security Audit Results
- [x] **Authentication / authorization:** not applicable. There are no accounts and no server; all data stays in the user's own browser (PRD decision).
- [x] **XSS:** the name `<img src=x onerror=alert(1)>` is shown as plain text in the list, the tooltip and the delete dialog. No script runs and no `<img>` element is created (E2E test). The code has no `dangerouslySetInnerHTML`, `innerHTML` or `eval`.
- [x] **Tampered storage:** invalid or foreign data in localStorage is rejected by schema checks and is not rendered or overwritten.
- [x] **Secrets:** no environment variables, API keys or Supabase references in the new code or the client bundle (`.next/static` scanned).
- [x] **Network:** the feature makes no network requests, so no data leaves the device.
- [x] **Rate limiting:** not applicable (no server).
- [ ] **Note for /deploy:** no security headers or Content-Security-Policy are configured yet. These are handled by the /deploy checklist; not a PROJ-1 bug.

### Bugs Found

#### BUG-1: `npm test` fails because Vitest also runs the Playwright E2E files
- **Severity:** Medium
- **Steps to Reproduce:**
  1. Have any file in `tests/` (e.g. `tests/PROJ-1-category-management.spec.ts`)
  2. Run `npm test`
  3. Expected: Vitest runs only the unit tests; all pass
  4. Actual: "Test Files 1 failed". Vitest loads the Playwright file and crashes with "Playwright Test did not expect test.beforeEach() to be called here". The 32 unit tests themselves pass.
- **Cause:** `vitest.config.ts` has no `include`/`exclude`, so it picks up `tests/*.spec.ts`.
- **Priority:** Fix before deployment (the /deploy checks run `npm test`)
- **Status:** FIXED 2026-12-09. `vitest.config.ts` now has `include: ['src/**/*.test.{ts,tsx}']`. `npm test` passes: 2 files, 32 tests.

#### BUG-2: `npm run lint` does not work (template tooling, existed before this feature)
- **Severity:** Low
- **Steps to Reproduce:** Run `npm run lint`. It fails with "Invalid project directory provided … lint".
- **Cause:** Next 16 removed `next lint`, and ESLint 9 ignores `.eslintrc.json`. With a flat config, the shadcn file `src/components/ui/sidebar.tsx` also reports one error (`Math.random` during render in `SidebarMenuSkeleton`, which the app doesn't use).
- **Priority:** Fix in next sprint (migrate to `eslint.config.mjs`, change the script to `eslint .`)

#### BUG-3: Playwright output folders are not in `.gitignore`
- **Severity:** Low
- **Steps to Reproduce:** Run `npm run test:e2e`, then `git status`: `test-results/` (and `playwright-report/` with the html reporter) show up as untracked.
- **Priority:** Nice to have (risk of committing test artifacts)
- **Status:** FIXED 2026-12-09. `.gitignore` now excludes `/test-results/`, `/playwright-report/`, `/blob-report/` and `/playwright/.cache/`.

### Summary
- **Acceptance Criteria:** 24/30 passed, 0 failed, 6 deferred (need usage data from PROJ-2, PROJ-3, PROJ-6)
- **Bugs Found:** 3 total (0 critical, 0 high, 1 medium, 2 low). BUG-1 and BUG-3 fixed; BUG-2 open (Low, template tooling).
- **Security:** Pass (one deployment note: security headers)
- **Cross-browser:** Chromium/Edge only; Firefox and Safari not tested
- **Production Ready:** YES, with no critical or high bugs; BUG-1 is fixed.
- **Recommendation:** Deploy. Re-test the 6 deferred criteria in the QA for PROJ-2.

## Deployment

**Production URL:** https://ai-coding-example.vercel.app (start page redirects to `/kategorien`)
**Deployed:** 2026-12-09
**Platform:** Vercel (Hobby), auto-deploy on push to GitHub `main` (BastRuss/ai-coding-example)
**Deployed commit:** `3cd02c4` (chore(PROJ-1): Add security headers for production)
**Git tag:** `v1.0.0-PROJ-1`
**Environment variables:** none required

### Pre-Deployment Checks
- [x] `npm run build` passes locally
- [ ] `npm run lint`: still broken (BUG-2, Low, template tooling). The new code was linted with a temporary flat config: no findings.
- [x] QA approved; no critical or high bugs (BUG-1 and BUG-3 fixed)
- [x] `npm test`: 32/32 pass
- [x] No secrets in git (only `.env.local.example` is tracked); the feature uses no environment variables
- [x] Database migrations: not applicable (no backend)
- [x] All code committed and pushed to `origin/main`

### Post-Deployment Verification
- [x] Production URL loads (HTTP 200); `/` redirects (307) to `/kategorien`; `lang="de"`
- [x] Security headers present in production: X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Strict-Transport-Security
- [x] Full E2E suite run against production: **66/66 pass** (Edge desktop 1440px and Edge mobile Pixel 7 viewport). This includes no JavaScript errors in the page.
- [x] Database / auth checks: not applicable
- [ ] Lighthouse: not measured. The Lighthouse CLI couldn't launch Edge on the dev PC. Manual check: Edge DevTools → Lighthouse on the production URL (target > 90).
- [ ] Error tracking: deliberately not set up (see Technical Decisions)

### Rollback
Vercel Dashboard → Deployments → previous deployment → "…" → "Promote to Production".
