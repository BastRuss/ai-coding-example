"use client"

import * as React from "react"
import { AlertTriangle, Plus, Tags } from "lucide-react"

import { CategoryDeleteDialog } from "@/components/categories/category-delete-dialog"
import { CategoryFormDialog, type CategoryFormTarget } from "@/components/categories/category-form-dialog"
import { CategoryList } from "@/components/categories/category-list"
import { useDataStore } from "@/components/data-store-provider"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { CategoryType } from "@/lib/data-store/types"

const TABS: { type: CategoryType; label: string; emptyText: string }[] = [
  { type: "expense", label: "Ausgaben", emptyText: "Noch keine Ausgabenkategorien" },
  { type: "income", label: "Einnahmen", emptyText: "Noch keine Einnahmenkategorien" },
]

export function CategoriesPage() {
  const { data, persistence } = useDataStore()
  const [activeType, setActiveType] = React.useState<CategoryType>("expense")
  const [formTarget, setFormTarget] = React.useState<CategoryFormTarget | null>(null)
  const [deleteId, setDeleteId] = React.useState<string | null>(null)

  const createMain = (type: CategoryType) => setFormTarget({ mode: "create-main", type })

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Kategorien</h1>
          <p className="text-sm text-muted-foreground">
            Gruppiere deine Einnahmen und Ausgaben in Haupt- und Unterkategorien.
          </p>
        </div>
        <Button onClick={() => createMain(activeType)} disabled={!data} className="shrink-0">
          <Plus className="mr-2 h-4 w-4" aria-hidden />
          Kategorie anlegen
        </Button>
      </div>

      {persistence === "unavailable" && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Daten werden nicht gespeichert</AlertTitle>
          <AlertDescription>
            Dein Browser erlaubt keinen Zugriff auf den lokalen Speicher (z. B. im privaten Modus).
            Änderungen gehen beim Schließen der Seite verloren.
          </AlertDescription>
        </Alert>
      )}
      {persistence === "unreadable" && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Gespeicherte Daten konnten nicht gelesen werden</AlertTitle>
          <AlertDescription>
            Deine gespeicherten Daten wurden nicht verändert. Bis das Problem behoben ist, werden
            Änderungen in dieser Sitzung nicht gespeichert.
          </AlertDescription>
        </Alert>
      )}

      {!data ? (
        <div className="space-y-3" aria-busy="true" aria-label="Kategorien werden geladen">
          <Skeleton className="h-10 w-56" />
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : (
        <Tabs value={activeType} onValueChange={(v) => setActiveType(v as CategoryType)}>
          <TabsList>
            {TABS.map((tab) => (
              <TabsTrigger key={tab.type} value={tab.type}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {TABS.map((tab) => {
            const hasAny = data.categories.some((c) => c.type === tab.type)
            return (
              <TabsContent key={tab.type} value={tab.type} className="mt-4">
                {hasAny ? (
                  <CategoryList
                    categories={data.categories}
                    type={tab.type}
                    onEdit={(categoryId) => setFormTarget({ mode: "edit", categoryId })}
                    onAddSub={(parentId) => setFormTarget({ mode: "create-sub", parentId })}
                    onDelete={setDeleteId}
                  />
                ) : (
                  <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed px-6 py-12 text-center">
                    <Tags className="h-8 w-8 text-muted-foreground" aria-hidden />
                    <div>
                      <p className="font-medium">{tab.emptyText}</p>
                      <p className="text-sm text-muted-foreground">
                        Lege eine Kategorie an, um deine {tab.label} zu gruppieren.
                      </p>
                    </div>
                    <Button variant="outline" onClick={() => createMain(tab.type)}>
                      <Plus className="mr-2 h-4 w-4" aria-hidden />
                      Kategorie anlegen
                    </Button>
                  </div>
                )}
              </TabsContent>
            )
          })}
        </Tabs>
      )}

      <CategoryFormDialog target={formTarget} onClose={() => setFormTarget(null)} />
      <CategoryDeleteDialog categoryId={deleteId} onClose={() => setDeleteId(null)} />
    </div>
  )
}
