import type { Metadata } from "next"

import { CategoriesPage } from "@/components/categories/categories-page"

export const metadata: Metadata = {
  title: "Kategorien · Budget-Dashboard",
}

export default function KategorienPage() {
  return <CategoriesPage />
}
