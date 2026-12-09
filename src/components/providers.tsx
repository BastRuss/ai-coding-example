"use client"

import { ThemeProvider } from "next-themes"

import { DataStoreProvider } from "@/components/data-store-provider"
import { Toaster } from "@/components/ui/sonner"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <DataStoreProvider>
        {children}
        <Toaster richColors position="top-right" />
      </DataStoreProvider>
    </ThemeProvider>
  )
}
