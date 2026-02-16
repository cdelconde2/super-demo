"use client"

import { NotesCanvas } from "@/components/notes"

interface NotesSlugPageProps {
  params: Promise<{ slug: string }>
}

export default function NotesSlugPage({ params }: NotesSlugPageProps) {
  return (
    <div className="h-full">
      <NotesCanvas paramsPromise={params} />
    </div>
  )
}
