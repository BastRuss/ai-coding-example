"use client"

import * as React from "react"
import { toast } from "sonner"

import {
  STORAGE_KEY,
  createInitialData,
  loadAppData,
  parseAppData,
  saveAppData,
} from "@/lib/data-store/storage"
import type { AppData } from "@/lib/data-store/types"

/**
 * saved:       changes are written to browser storage
 * unavailable: storage is blocked, changes only last for this session
 * unreadable:  stored data could not be read; it is left untouched and changes are not saved
 */
export type Persistence = "saved" | "unavailable" | "unreadable"

interface DataStoreContextValue {
  /** null while the data is loaded from the browser. */
  data: AppData | null
  persistence: Persistence
  /** Applies a change and saves it. Returns false if saving failed (the change is then discarded). */
  update: (change: (data: AppData) => AppData) => boolean
}

const DataStoreContext = React.createContext<DataStoreContextValue | null>(null)

export function DataStoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = React.useState<AppData | null>(null)
  const [persistence, setPersistence] = React.useState<Persistence>("saved")
  const dataRef = React.useRef<AppData | null>(null)
  const persistenceRef = React.useRef<Persistence>("saved")

  const apply = React.useCallback((next: AppData, nextPersistence?: Persistence) => {
    dataRef.current = next
    setData(next)
    if (nextPersistence) {
      persistenceRef.current = nextPersistence
      setPersistence(nextPersistence)
    }
  }, [])

  // Load once in the browser (localStorage does not exist during server rendering).
  React.useEffect(() => {
    const result = loadAppData()
    switch (result.status) {
      case "ok":
        apply(result.data, "saved")
        break
      case "empty": {
        const initial = createInitialData()
        try {
          saveAppData(initial)
          apply(initial, "saved")
        } catch {
          apply(initial, "unavailable")
        }
        break
      }
      case "unavailable":
        apply(createInitialData(), "unavailable")
        break
      case "unreadable":
        apply(createInitialData(), "unreadable")
        break
    }
  }, [apply])

  // Another tab saved: take over its data instead of later overwriting it with an old copy.
  React.useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key !== STORAGE_KEY || persistenceRef.current !== "saved" || !event.newValue) return
      const next = parseAppData(event.newValue)
      if (next) apply(next)
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [apply])

  const update = React.useCallback(
    (change: (data: AppData) => AppData): boolean => {
      const current = dataRef.current
      if (!current) return false
      let next: AppData
      try {
        next = change(current)
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Die Änderung ist fehlgeschlagen.")
        return false
      }
      if (persistenceRef.current === "saved") {
        try {
          saveAppData(next)
        } catch {
          toast.error("Speichern fehlgeschlagen", {
            description:
              "Der Browser-Speicher ist voll oder nicht verfügbar. Deine Änderung wurde nicht übernommen.",
          })
          return false
        }
      }
      apply(next)
      return true
    },
    [apply],
  )

  const value = React.useMemo(() => ({ data, persistence, update }), [data, persistence, update])

  return <DataStoreContext.Provider value={value}>{children}</DataStoreContext.Provider>
}

export function useDataStore(): DataStoreContextValue {
  const context = React.useContext(DataStoreContext)
  if (!context) throw new Error("useDataStore must be used inside <DataStoreProvider>")
  return context
}
