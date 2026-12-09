"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Lock } from "lucide-react"
import { useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { ColorSwatchPicker, INHERIT_COLOR, type ColorChoice } from "@/components/categories/color-swatch-picker"
import { useDataStore } from "@/components/data-store-provider"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { getCategoryUsage, totalUsage } from "@/lib/data-store/category-usage"
import {
  CATEGORY_NAME_MAX_LENGTH,
  addCategory,
  getDeletionIds,
  getMainCategories,
  suggestColor,
  updateCategory,
  validateCategoryName,
} from "@/lib/data-store/category-rules"
import { CATEGORY_COLORS, type AppData, type CategoryType } from "@/lib/data-store/types"

export type CategoryFormTarget =
  | { mode: "create-main"; type: CategoryType }
  | { mode: "create-sub"; parentId: string }
  | { mode: "edit"; categoryId: string }

interface CategoryFormDialogProps {
  target: CategoryFormTarget | null
  onClose: () => void
}

export function CategoryFormDialog({ target, onClose }: CategoryFormDialogProps) {
  const { data } = useDataStore()
  return (
    <Dialog open={target !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        {target && data && <CategoryForm target={target} data={data} onDone={onClose} />}
      </DialogContent>
    </Dialog>
  )
}

const TYPE_LABEL: Record<CategoryType, string> = { expense: "Ausgabe", income: "Einnahme" }

interface CategoryFormProps {
  target: CategoryFormTarget
  data: AppData
  onDone: () => void
}

function CategoryForm({ target, data, onDone }: CategoryFormProps) {
  const { update } = useDataStore()
  const categories = data.categories

  const editing = target.mode === "edit" ? categories.find((c) => c.id === target.categoryId) : undefined
  const initialParentId =
    target.mode === "create-sub" ? target.parentId : target.mode === "edit" ? (editing?.parentId ?? null) : null
  const isSub = initialParentId !== null
  const initialParent = initialParentId ? categories.find((c) => c.id === initialParentId) : undefined
  const initialType: CategoryType =
    target.mode === "create-main" ? target.type : (initialParent?.type ?? editing?.type ?? "expense")

  // A main category's type is locked once it or one of its subcategories is in use.
  const typeLocked = React.useMemo(() => {
    if (!editing || isSub) return false
    return totalUsage(getCategoryUsage(data, getDeletionIds(categories, editing.id))) > 0
  }, [editing, isSub, data, categories])

  const schema = React.useMemo(
    () =>
      z
        .object({
          name: z.string(),
          type: z.enum(["expense", "income"]),
          parentId: z.string(),
          color: z.enum([...CATEGORY_COLORS, INHERIT_COLOR]),
        })
        .superRefine((values, ctx) => {
          const error = validateCategoryName(
            categories,
            values.name,
            isSub ? values.parentId : null,
            editing?.id,
          )
          if (error) ctx.addIssue({ code: "custom", path: ["name"], message: error })
          if (isSub && !values.parentId)
            ctx.addIssue({ code: "custom", path: ["parentId"], message: "Bitte eine Hauptkategorie wählen" })
          if (!isSub && values.color === INHERIT_COLOR)
            ctx.addIssue({ code: "custom", path: ["color"], message: "Bitte eine Farbe wählen" })
        }),
    [categories, isSub, editing?.id],
  )
  type FormValues = z.infer<typeof schema>

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: editing?.name ?? "",
      type: initialType,
      parentId: initialParentId ?? "",
      color: (editing ? (editing.color ?? INHERIT_COLOR) : isSub ? INHERIT_COLOR : suggestColor(categories)) as ColorChoice,
    },
  })

  const selectedParentId = useWatch({ control: form.control, name: "parentId" })
  const selectedParent = categories.find((c) => c.id === selectedParentId)
  const parentOptions = getMainCategories(categories, initialType)

  function onSubmit(values: FormValues) {
    const color = values.color === INHERIT_COLOR ? null : values.color
    const ok = update((current) =>
      editing
        ? updateCategory(current, editing.id, {
            name: values.name,
            color,
            ...(isSub ? { parentId: values.parentId } : typeLocked ? {} : { type: values.type }),
          })
        : addCategory(current, {
            name: values.name,
            type: values.type,
            color,
            parentId: isSub ? values.parentId : null,
          }),
    )
    if (ok) {
      toast.success(editing ? "Kategorie gespeichert" : "Kategorie angelegt")
      onDone()
    }
  }

  if (target.mode === "edit" && !editing) {
    return (
      <DialogHeader>
        <DialogTitle>Kategorie nicht gefunden</DialogTitle>
        <DialogDescription>Diese Kategorie wurde inzwischen gelöscht.</DialogDescription>
      </DialogHeader>
    )
  }

  const title = editing
    ? "Kategorie bearbeiten"
    : isSub
      ? "Unterkategorie anlegen"
      : "Kategorie anlegen"

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {isSub
              ? `Unterkategorien gehören immer zum Typ ihrer Hauptkategorie (${TYPE_LABEL[initialType]}).`
              : "Hauptkategorien gruppieren deine Einnahmen oder Ausgaben."}
          </DialogDescription>
        </DialogHeader>

        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input autoComplete="off" maxLength={CATEGORY_NAME_MAX_LENGTH + 20} autoFocus {...field} />
              </FormControl>
              <FormDescription>
                {field.value.trim().length}/{CATEGORY_NAME_MAX_LENGTH} Zeichen
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {!isSub && (
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Typ</FormLabel>
                <FormControl>
                  <RadioGroup
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={typeLocked}
                    className="flex gap-6"
                  >
                    {(["expense", "income"] as const).map((type) => (
                      <div key={type} className="flex items-center gap-2">
                        <RadioGroupItem value={type} id={`category-type-${type}`} />
                        <Label htmlFor={`category-type-${type}`} className="font-normal">
                          {TYPE_LABEL[type]}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </FormControl>
                {typeLocked ? (
                  <p className="flex items-start gap-1.5 text-sm text-muted-foreground">
                    <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                    Der Typ kann nicht geändert werden, weil diese Kategorie oder eine ihrer
                    Unterkategorien bereits verwendet wird.
                  </p>
                ) : (
                  editing &&
                  categories.some((c) => c.parentId === editing.id) && (
                    <FormDescription>Unterkategorien wechseln den Typ mit.</FormDescription>
                  )
                )}
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {isSub && (
          <FormField
            control={form.control}
            name="parentId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Hauptkategorie</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Hauptkategorie wählen" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {parentOptions.map((parent) => (
                      <SelectItem key={parent.id} value={parent.id}>
                        {parent.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <FormField
          control={form.control}
          name="color"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Farbe</FormLabel>
              <FormControl>
                <ColorSwatchPicker
                  value={field.value}
                  onChange={field.onChange}
                  inheritedColor={isSub ? (selectedParent?.color ?? undefined) : undefined}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="outline" onClick={onDone}>
            Abbrechen
          </Button>
          <Button type="submit">Speichern</Button>
        </DialogFooter>
      </form>
    </Form>
  )
}
