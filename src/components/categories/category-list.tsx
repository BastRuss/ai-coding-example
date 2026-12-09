"use client"

import { MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react"

import { CategoryColorDot } from "@/components/categories/category-color-dot"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { buildCategoryTree, resolveColor } from "@/lib/data-store/category-rules"
import type { Category, CategoryType } from "@/lib/data-store/types"
import { cn } from "@/lib/utils"

interface CategoryListProps {
  categories: Category[]
  type: CategoryType
  onEdit: (id: string) => void
  onAddSub: (parentId: string) => void
  onDelete: (id: string) => void
}

export function CategoryList({ categories, type, onEdit, onAddSub, onDelete }: CategoryListProps) {
  const tree = buildCategoryTree(categories, type)

  return (
    <ul className="divide-y rounded-lg border" aria-label={type === "expense" ? "Ausgabenkategorien" : "Einnahmenkategorien"}>
      {tree.map(({ category, children }) => (
        <li key={category.id}>
          <CategoryRow
            category={category}
            color={resolveColor(category, categories)}
            onEdit={onEdit}
            onAddSub={onAddSub}
            onDelete={onDelete}
          />
          {children.length > 0 && (
            <ul aria-label={`Unterkategorien von ${category.name}`}>
              {children.map((child) => (
                <li key={child.id}>
                  <CategoryRow
                    category={child}
                    color={resolveColor(child, categories)}
                    isSub
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  )
}

interface CategoryRowProps {
  category: Category
  color: ReturnType<typeof resolveColor>
  isSub?: boolean
  onEdit: (id: string) => void
  onAddSub?: (parentId: string) => void
  onDelete: (id: string) => void
}

function CategoryRow({ category, color, isSub, onEdit, onAddSub, onDelete }: CategoryRowProps) {
  return (
    <div className={cn("flex min-h-12 items-center gap-3 py-1.5 pr-2", isSub ? "pl-10" : "pl-4")}>
      <CategoryColorDot color={color} className={isSub ? "h-2.5 w-2.5" : undefined} />
      <span
        className={cn("min-w-0 flex-1 truncate", isSub ? "text-sm text-muted-foreground" : "font-medium")}
        title={category.name}
      >
        {category.name}
      </span>
      {/* modal={false}: avoids Radix leaving the page unclickable when a menu item opens a dialog */}
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-9 w-9 shrink-0" aria-label={`Aktionen für ${category.name}`}>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => onEdit(category.id)}>
            <Pencil className="mr-2 h-4 w-4" aria-hidden />
            Bearbeiten
          </DropdownMenuItem>
          {!isSub && onAddSub && (
            <DropdownMenuItem onSelect={() => onAddSub(category.id)}>
              <Plus className="mr-2 h-4 w-4" aria-hidden />
              Unterkategorie anlegen
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onSelect={() => onDelete(category.id)}
            className="text-destructive focus:text-destructive"
          >
            <Trash2 className="mr-2 h-4 w-4" aria-hidden />
            Löschen
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
