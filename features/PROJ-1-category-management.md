# PROJ-1: Category Management

## Status: Planned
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
- [ ] How many colors should the fixed palette have (proposal: 10–12)? To be settled in /architecture or /frontend.
- [ ] Should there be an upper limit on the number of categories (e.g. 100)? No need found so far.
- [ ] Where does category management sit in the navigation (its own page vs. a settings area)? To be decided in /architecture.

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

---
<!-- Sections below are added by subsequent skills -->

## Tech Design (Solution Architect)
_To be added by /architecture_

## QA Test Results
_To be added by /qa_

## Deployment
_To be added by /deploy_
