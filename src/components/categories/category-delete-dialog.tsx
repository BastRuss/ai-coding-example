"use client"

import * as React from "react"
import { toast } from "sonner"

import { useDataStore } from "@/components/data-store-provider"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { buttonVariants } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { getCategoryUsage, totalUsage, type CategoryUsage } from "@/lib/data-store/category-usage"
import {
  compareByName,
  deleteCategory,
  getChildren,
  getDeletionIds,
  getReplacementCandidates,
} from "@/lib/data-store/category-rules"
import type { AppData, Category } from "@/lib/data-store/types"

const UNCATEGORIZED = "__uncategorized__"

interface CategoryDeleteDialogProps {
  categoryId: string | null
  onClose: () => void
}

export function CategoryDeleteDialog({ categoryId, onClose }: CategoryDeleteDialogProps) {
  const { data } = useDataStore()
  const category = categoryId ? data?.categories.find((c) => c.id === categoryId) : undefined

  return (
    <AlertDialog open={categoryId !== null} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent className="max-h-[90vh] overflow-y-auto">
        {category && data && <DeleteContent category={category} data={data} onDone={onClose} />}
      </AlertDialogContent>
    </AlertDialog>
  )
}

function pluralize(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`
}

function usageSummary(usage: CategoryUsage): string {
  return [
    pluralize(usage.transactions, "Transaktion", "Transaktionen"),
    pluralize(usage.budgets, "Budget", "Budgets"),
    pluralize(usage.rules, "Regel", "Regeln"),
  ].join(", ")
}

function candidateLabel(candidate: Category, categories: Category[]): string {
  if (!candidate.parentId) return candidate.name
  const parent = categories.find((c) => c.id === candidate.parentId)
  return parent ? `${parent.name} › ${candidate.name}` : candidate.name
}

function DeleteContent({ category, data, onDone }: { category: Category; data: AppData; onDone: () => void }) {
  const { update } = useDataStore()
  const [replacement, setReplacement] = React.useState<string>(UNCATEGORIZED)

  const categories = data.categories
  const children = getChildren(categories, category.id)
  const usage = getCategoryUsage(data, getDeletionIds(categories, category.id))
  const inUse = totalUsage(usage) > 0

  // Candidates in list order: main category, then its subcategories.
  const candidates = getReplacementCandidates(categories, category.id).sort((a, b) => {
    const mainA = a.parentId ? categories.find((c) => c.id === a.parentId)! : a
    const mainB = b.parentId ? categories.find((c) => c.id === b.parentId)! : b
    if (mainA.id !== mainB.id) return compareByName(mainA, mainB)
    if (!a.parentId) return -1
    if (!b.parentId) return 1
    return compareByName(a, b)
  })

  function onConfirm() {
    const replacementId = inUse && replacement !== UNCATEGORIZED ? replacement : null
    const ok = update((current) => deleteCategory(current, category.id, replacementId))
    if (ok) {
      toast.success(`„${category.name}“ wurde gelöscht`)
      onDone()
    }
  }

  return (
    <>
      <AlertDialogHeader>
        <AlertDialogTitle className="break-words">„{category.name}“ löschen?</AlertDialogTitle>
        <AlertDialogDescription asChild>
          <div className="space-y-3 text-sm text-muted-foreground">
            {!inUse && children.length === 0 && <p>Diese Kategorie wird dauerhaft gelöscht.</p>}

            {children.length > 0 && (
              <div>
                <p>Diese Unterkategorien werden mitgelöscht:</p>
                <ul className="mt-1 list-inside list-disc text-foreground">
                  {children.map((child) => (
                    <li key={child.id} className="break-words">
                      {child.name}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {inUse && (
              <p>
                Betroffen: <span className="font-medium text-foreground">{usageSummary(usage)}</span>.
                Budgets und Regeln dieser Kategorien werden entfernt.
              </p>
            )}
          </div>
        </AlertDialogDescription>
      </AlertDialogHeader>

      {inUse && (
        <div className="space-y-2">
          <Label htmlFor="replacement-category">Transaktionen verschieben nach</Label>
          <Select value={replacement} onValueChange={setReplacement}>
            <SelectTrigger id="replacement-category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={UNCATEGORIZED}>Unkategorisiert</SelectItem>
              {candidates.map((candidate) => (
                <SelectItem key={candidate.id} value={candidate.id}>
                  {candidateLabel(candidate, categories)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <AlertDialogFooter>
        <AlertDialogCancel>Abbrechen</AlertDialogCancel>
        <AlertDialogAction
          className={buttonVariants({ variant: "destructive" })}
          onClick={(event) => {
            // Keep the dialog open if saving fails; close it ourselves on success.
            event.preventDefault()
            onConfirm()
          }}
        >
          Löschen
        </AlertDialogAction>
      </AlertDialogFooter>
    </>
  )
}
