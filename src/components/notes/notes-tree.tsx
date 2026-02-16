"use client"

import { useState, useCallback, useEffect } from "react"
import {
  ChevronRight,
  ChevronDown,
  Plus,
  MoreHorizontal,
  FileText,
  Trash2,
  Copy,
  Edit3,
  Search,
  StickyNote,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import type { Note, NoteTreeItem } from "@/lib/notes/types"
import { buildNoteTree } from "@/lib/notes/types"

// ============================================================================
// Types
// ============================================================================

interface NotesTreeProps {
  notes: Note[]
  organizationName?: string
  selectedNoteId?: string
  onSelectNote: (note: Note) => void
  onCreateNote: (parentId?: string) => void
  onDeleteNote: (noteId: string) => void
  onRenameNote: (noteId: string, newName: string) => void
  onDuplicateNote: (noteId: string) => void
}

// ============================================================================
// Tree Item Component
// ============================================================================

interface TreeItemProps {
  item: NoteTreeItem
  level: number
  selectedNoteId?: string
  expandedIds: Set<string>
  onToggleExpand: (id: string) => void
  onSelectNote: (note: Note) => void
  onCreateNote: (parentId?: string) => void
  onDeleteNote: (noteId: string) => void
  onRenameNote: (noteId: string, newName: string) => void
  onDuplicateNote: (noteId: string) => void
}

function TreeItem({
  item,
  level,
  selectedNoteId,
  expandedIds,
  onToggleExpand,
  onSelectNote,
  onCreateNote,
  onDeleteNote,
  onRenameNote,
  onDuplicateNote,
}: TreeItemProps) {
  const [isRenaming, setIsRenaming] = useState(false)
  const [renameValue, setRenameValue] = useState(item.note.name)

  const isExpanded = expandedIds.has(item.note.id)
  const hasChildren = item.children.length > 0
  const isSelected = item.note.id === selectedNoteId

  const handleRenameSubmit = () => {
    if (renameValue.trim() && renameValue !== item.note.name) {
      onRenameNote(item.note.id, renameValue.trim())
    }
    setIsRenaming(false)
  }

  const handleRenameKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleRenameSubmit()
    } else if (e.key === "Escape") {
      setRenameValue(item.note.name)
      setIsRenaming(false)
    }
  }

  return (
    <div>
      <div
        style={{ paddingLeft: `${level * 16 + 8}px` }}
        className={cn(
          "group flex items-center gap-1 px-2 py-1.5 rounded-lg cursor-pointer transition-colors",
          isSelected
            ? "bg-blue-100 text-blue-900"
            : "hover:bg-slate-100 text-slate-700"
        )}
        onClick={() => onSelectNote(item.note)}
      >
        {/* Expand/collapse button */}
        <button
          onClick={(e) => {
            e.stopPropagation()
            onToggleExpand(item.note.id)
          }}
          className={cn(
            "w-5 h-5 flex items-center justify-center rounded hover:bg-slate-200 transition-colors",
            !hasChildren && "invisible"
          )}
        >
          {isExpanded ? (
            <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
          )}
        </button>

        {/* Icon */}
        <div className="w-5 h-5 flex items-center justify-center">
          {item.note.data?.icon ? (
            <span className="text-sm">{item.note.data.icon}</span>
          ) : (
            <FileText className="w-4 h-4 text-slate-400" />
          )}
        </div>

        {/* Title */}
        {isRenaming ? (
          <input
            type="text"
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            onBlur={handleRenameSubmit}
            onKeyDown={handleRenameKeyDown}
            onClick={(e) => e.stopPropagation()}
            className="flex-1 px-1 py-0.5 text-sm bg-white border border-blue-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            autoFocus
          />
        ) : (
          <span className="flex-1 text-sm truncate">{item.note.name}</span>
        )}

        {/* Actions menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              onClick={(e) => e.stopPropagation()}
              className={cn(
                "w-6 h-6 flex items-center justify-center rounded hover:bg-slate-200 transition-opacity",
                isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
              )}
            >
              <MoreHorizontal className="w-4 h-4 text-slate-500" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation()
                onCreateNote(item.note.id)
              }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add sub-note
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation()
                setIsRenaming(true)
              }}
            >
              <Edit3 className="w-4 h-4 mr-2" />
              Rename
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation()
                onDuplicateNote(item.note.id)
              }}
            >
              <Copy className="w-4 h-4 mr-2" />
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation()
                onDeleteNote(item.note.id)
              }}
              className="text-red-600 focus:text-red-600"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Children */}
      {isExpanded && hasChildren && (
        <div>
          {item.children.map((child) => (
            <TreeItem
              key={child.note.id}
              item={child}
              level={level + 1}
              selectedNoteId={selectedNoteId}
              expandedIds={expandedIds}
              onToggleExpand={onToggleExpand}
              onSelectNote={onSelectNote}
              onCreateNote={onCreateNote}
              onDeleteNote={onDeleteNote}
              onRenameNote={onRenameNote}
              onDuplicateNote={onDuplicateNote}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// ============================================================================
// Main Component
// ============================================================================

export function NotesTree({
  notes,
  organizationName = "Demo",
  selectedNoteId,
  onSelectNote,
  onCreateNote,
  onDeleteNote,
  onRenameNote,
  onDuplicateNote,
}: NotesTreeProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())
  const [searchQuery, setSearchQuery] = useState("")
  const [hasAutoExpanded, setHasAutoExpanded] = useState(false)

  // Auto-expand parent notes when notes data loads
  useEffect(() => {
    if (notes.length > 0 && !hasAutoExpanded) {
      const parents = new Set<string>()
      for (const note of notes) {
        if (note.data?.parent_note_id) {
          parents.add(note.data.parent_note_id)
        }
      }
      setExpandedIds(parents)
      setHasAutoExpanded(true)
    }
  }, [notes, hasAutoExpanded])

  const toggleExpand = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }, [])

  // Filter notes by search query
  const filteredNotes = searchQuery.trim()
    ? notes.filter((note) =>
        note.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : notes

  const treeItems = buildNoteTree(filteredNotes)
  const hasNotes = treeItems.length > 0

  return (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-slate-200/80">
        <div className="flex items-center gap-2">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-100/80 border-0 rounded-lg text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          <button
            onClick={() => onCreateNote()}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            title="New note"
          >
            <Plus className="w-4 h-4 text-slate-500" />
          </button>
        </div>
      </div>

      {/* Tree */}
      <div className="flex-1 overflow-y-auto p-2">
        {!hasNotes && !searchQuery ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3">
              <FileText className="w-6 h-6 text-slate-400" />
            </div>
            <p className="text-sm text-slate-600 mb-1">No notes yet</p>
            <p className="text-xs text-slate-400 mb-4">
              Create your first note to get started
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onCreateNote()}
              className="gap-1.5"
            >
              <Plus className="w-4 h-4" />
              New Note
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Organization Notes Section */}
            <div>
              <div className="flex items-center gap-2 w-full px-2 py-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <StickyNote className="w-3.5 h-3.5" />
                {organizationName} Notes
              </div>
              
              <div className="mt-1 space-y-0.5">
                {treeItems.length === 0 ? (
                  <p className="px-6 py-2 text-xs text-slate-400">
                    {searchQuery ? "No matching notes" : "No notes yet"}
                  </p>
                ) : (
                  treeItems.map((item) => (
                    <TreeItem
                      key={item.note.id}
                      item={item}
                      level={0}
                      selectedNoteId={selectedNoteId}
                      expandedIds={expandedIds}
                      onToggleExpand={toggleExpand}
                      onSelectNote={onSelectNote}
                      onCreateNote={onCreateNote}
                      onDeleteNote={onDeleteNote}
                      onRenameNote={onRenameNote}
                      onDuplicateNote={onDuplicateNote}
                    />
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
