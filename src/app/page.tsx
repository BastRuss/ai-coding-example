import { redirect } from "next/navigation"

// Until the dashboard (PROJ-4) exists, the start page is category management.
export default function Home() {
  redirect("/kategorien")
}
