"use client"

import { useState, useCallback, useEffect, use } from "react"
import { useRouter, usePathname } from "next/navigation"
import { NotesTree } from "./notes-tree"
import { NoteEditor } from "./note-editor"
import { FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useDemo } from "@/lib/demo-context"
import { useDemoSync, useSystemData } from "@/lib/demo-sync"
import type { Note } from "@/lib/notes/types"

// ============================================================================
// Slug Helpers
// ============================================================================

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "") // Remove special characters
    .replace(/\s+/g, "-") // Replace spaces with hyphens
    .replace(/-+/g, "-") // Remove consecutive hyphens
    .replace(/^-|-$/g, "") // Remove leading/trailing hyphens
    .substring(0, 80) // Limit length
    || "untitled"
}

function findNoteBySlug(notes: Note[], slug: string): Note | undefined {
  // First try exact slug match
  for (const note of notes) {
    if (generateSlug(note.name) === slug) {
      return note
    }
  }
  // Fallback: try ID match (for backwards compat)
  return notes.find(n => n.id === slug)
}

// ============================================================================
// Main Component
// ============================================================================

interface NotesCanvasProps {
  paramsPromise?: Promise<{ slug: string }>
}

export function NotesCanvas({ paramsPromise }: NotesCanvasProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { organization } = useDemo()
  const { cache } = useDemoSync()
  const { data: notesData, loading } = useSystemData("notes")
  
  const [selectedNote, setSelectedNote] = useState<Note | null>(null)
  const [saving, setSaving] = useState(false)
  const [notes, setNotes] = useState<Note[]>([])
  const [initialSlug, setInitialSlug] = useState<string | null>(null)
  const [hasInitialized, setHasInitialized] = useState(false)

  // Resolve params promise if provided
  useEffect(() => {
    if (paramsPromise) {
      paramsPromise.then(params => {
        setInitialSlug(params.slug)
      })
    }
  }, [paramsPromise])

  // Update notes when data loads
  useEffect(() => {
    if (notesData?.entities) {
      const mappedNotes = notesData.entities.map(e => ({
        id: e.id,
        name: e.name,
        status: e.status,
        created_at: e.created_at,
        updated_at: e.updated_at,
        data: (e.data || { content: '' }) as Note['data']
      }))
      setNotes(mappedNotes)
    }
  }, [notesData])

  // Auto-select initial note when notes load
  useEffect(() => {
    if (notes.length > 0 && !hasInitialized) {
      // Check URL slug first
      if (initialSlug) {
        const foundNote = findNoteBySlug(notes, initialSlug)
        if (foundNote) {
          setSelectedNote(foundNote)
          setHasInitialized(true)
          return
        }
      }
      
      // If we're on the base /notes path, select welcome note
      if (pathname === "/notes" || !initialSlug) {
        // Auto-select the welcome note or first root-level note
        const welcomeNote = notes.find(n => n.id === "note-welcome")
        if (welcomeNote) {
          setSelectedNote(welcomeNote)
          // Update URL to include slug
          router.replace(`/notes/${generateSlug(welcomeNote.name)}`, { scroll: false })
        } else {
          // Select first root-level note (no parent)
          const rootNote = notes.find(n => !n.data?.parent_note_id)
          if (rootNote) {
            setSelectedNote(rootNote)
            router.replace(`/notes/${generateSlug(rootNote.name)}`, { scroll: false })
          }
        }
        setHasInitialized(true)
      }
    }
  }, [initialSlug, notes, hasInitialized, pathname, router])

  // Navigate to a note by ID (for mention clicks and tree selection)
  const handleNavigateToNote = useCallback((noteId: string) => {
    const targetNote = notes.find(n => n.id === noteId)
    if (targetNote) {
      setSelectedNote(targetNote)
      const slug = generateSlug(targetNote.name)
      router.push(`/notes/${slug}`, { scroll: false })
    }
  }, [notes, router])

  // Handle note selection from tree
  const handleSelectNote = useCallback((note: Note) => {
    setSelectedNote(note)
    const slug = generateSlug(note.name)
    router.push(`/notes/${slug}`, { scroll: false })
  }, [router])

  // Save notes to cache
  const saveNotesToCache = useCallback(async (updatedNotes: Note[]) => {
    if (!cache) return
    
    const config = notesData?.config || null
    await cache.saveSystemData("notes", {
      activated: true,
      config,
      entities: updatedNotes as unknown as import("@/lib/types").Entity[],
      total: updatedNotes.length,
    })
  }, [cache, notesData?.config])

  // Create a new note
  const handleCreateNote = useCallback(async (parentId?: string) => {
    const newNote: Note = {
      id: crypto.randomUUID(),
      name: "New Note",
      status: "active",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      data: {
        content: "<h1>New Note</h1><p></p>",
        parent_note_id: parentId || undefined,
      },
    }

    const updatedNotes = [...notes, newNote]
    setNotes(updatedNotes)
    setSelectedNote(newNote)
    await saveNotesToCache(updatedNotes)
    
    // Navigate to new note
    router.push(`/notes/${generateSlug(newNote.name)}`, { scroll: false })
  }, [notes, saveNotesToCache, router])

  // Delete a note
  const handleDeleteNote = useCallback(async (noteId: string) => {
    if (!confirm("Are you sure you want to delete this note?")) return

    // Also delete child notes
    const idsToDelete = new Set<string>([noteId])
    
    // Find all descendants
    const findDescendants = (parentId: string) => {
      for (const note of notes) {
        if (note.data?.parent_note_id === parentId) {
          idsToDelete.add(note.id)
          findDescendants(note.id)
        }
      }
    }
    findDescendants(noteId)
    
    const updatedNotes = notes.filter(n => !idsToDelete.has(n.id))
    setNotes(updatedNotes)
    
    if (selectedNote && idsToDelete.has(selectedNote.id)) {
      setSelectedNote(null)
      router.push("/notes", { scroll: false })
    }
    
    await saveNotesToCache(updatedNotes)
  }, [notes, selectedNote, saveNotesToCache, router])

  // Rename a note
  const handleRenameNote = useCallback(async (noteId: string, newName: string) => {
    const updatedNotes = notes.map(n => 
      n.id === noteId 
        ? { ...n, name: newName, updated_at: new Date().toISOString() }
        : n
    )
    setNotes(updatedNotes)
    
    if (selectedNote?.id === noteId) {
      const updatedNote = { ...selectedNote, name: newName }
      setSelectedNote(updatedNote)
      // Update URL with new slug
      router.replace(`/notes/${generateSlug(newName)}`, { scroll: false })
    }
    
    await saveNotesToCache(updatedNotes)
  }, [notes, selectedNote, saveNotesToCache, router])

  // Duplicate a note
  const handleDuplicateNote = useCallback(async (noteId: string) => {
    const noteToDuplicate = notes.find((n) => n.id === noteId)
    if (!noteToDuplicate) return

    const newNote: Note = {
      id: crypto.randomUUID(),
      name: `${noteToDuplicate.name} (copy)`,
      status: "active",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      data: {
        ...noteToDuplicate.data,
        parent_note_id: noteToDuplicate.data?.parent_note_id || undefined,
      },
    }

    const updatedNotes = [...notes, newNote]
    setNotes(updatedNotes)
    setSelectedNote(newNote)
    await saveNotesToCache(updatedNotes)
    
    router.push(`/notes/${generateSlug(newNote.name)}`, { scroll: false })
  }, [notes, saveNotesToCache, router])

  // Update a note
  const handleUpdateNote = useCallback(async (updates: { name?: string; data?: Record<string, unknown> }) => {
    if (!selectedNote) return
    
    setSaving(true)
    try {
      const updatedNote: Note = {
        ...selectedNote,
        name: updates.name || selectedNote.name,
        data: updates.data ? { ...selectedNote.data, ...updates.data } as Note['data'] : selectedNote.data,
        updated_at: new Date().toISOString(),
      }
      
      const updatedNotes = notes.map(n => 
        n.id === selectedNote.id ? updatedNote : n
      )
      
      setNotes(updatedNotes)
      setSelectedNote(updatedNote)
      
      // Update URL if name changed
      if (updates.name && updates.name !== selectedNote.name) {
        router.replace(`/notes/${generateSlug(updates.name)}`, { scroll: false })
      }
      
      await saveNotesToCache(updatedNotes)
    } finally {
      setSaving(false)
    }
  }, [selectedNote, notes, saveNotesToCache, router])

  // Show loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center h-full bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-slate-200 border-t-blue-500 rounded-full animate-spin" />
          <p className="text-sm text-slate-500">Loading notes...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full bg-slate-50 overflow-hidden">
      {/* Left sidebar - Notes tree */}
      <div className="w-64 flex-shrink-0 min-h-0">
        <NotesTree
          notes={notes}
          organizationName={organization.name}
          selectedNoteId={selectedNote?.id}
          onSelectNote={handleSelectNote}
          onCreateNote={handleCreateNote}
          onDeleteNote={handleDeleteNote}
          onRenameNote={handleRenameNote}
          onDuplicateNote={handleDuplicateNote}
        />
      </div>

      {/* Main content - Editor */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0">
        {selectedNote ? (
          <NoteEditor
            key={selectedNote.id}
            note={selectedNote}
            notes={notes}
            onUpdate={handleUpdateNote}
            onNavigateToNote={handleNavigateToNote}
            saving={saving}
          />
        ) : (
          /* Empty state */
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center max-w-sm">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-slate-400" />
              </div>
              <h2 className="text-lg font-semibold text-slate-800 mb-2">
                Select a note
              </h2>
              <p className="text-sm text-slate-500 mb-4">
                Choose a note from the sidebar to start editing, or create a new one.
              </p>
              <Button onClick={() => handleCreateNote()} className="gap-2">
                Create Note
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
