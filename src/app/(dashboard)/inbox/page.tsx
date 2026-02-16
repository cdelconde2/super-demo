"use client"

import { useState, useEffect } from "react"
import { InboxView, type InboxCategory, type InboxThread } from "@/components/inbox"
import { useDemoSync } from "@/lib/demo-sync"

export default function InboxPage() {
  const { getInboxData } = useDemoSync()
  const [categories, setCategories] = useState<InboxCategory[]>([])
  const [threads, setThreads] = useState<InboxThread[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadInboxData() {
      try {
        const data = await getInboxData()
        if (data) {
          setCategories(data.categories || [])
          setThreads(data.threads || [])
        }
      } catch (error) {
        console.error("Failed to load inbox data:", error)
      } finally {
        setLoading(false)
      }
    }
    loadInboxData()
  }, [getInboxData])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-pulse text-slate-500">Loading inbox...</div>
      </div>
    )
  }

  return <InboxView categories={categories} threads={threads} />
}
