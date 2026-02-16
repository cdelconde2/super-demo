import { redirect } from "next/navigation"

export default function Home() {
  // Redirect to notes as the default demo entry point
  redirect("/notes")
}
