// Notes Types for Demo

export interface NoteData {
  content: string // HTML content from TipTap
  parent_note_id?: string // For nested notes hierarchy
  icon?: string // Optional emoji icon
  [key: string]: unknown
}

export interface Note {
  id: string
  name: string
  status: string
  created_at: string
  updated_at: string
  data: NoteData
}

export interface NoteTreeItem {
  note: Note
  children: NoteTreeItem[]
  isExpanded?: boolean
}

// Build a tree structure from flat notes array
export function buildNoteTree(notes: Note[]): NoteTreeItem[] {
  const noteMap = new Map<string, NoteTreeItem>()
  const rootItems: NoteTreeItem[] = []

  // First pass: create all tree items
  for (const note of notes) {
    noteMap.set(note.id, { note, children: [] })
  }

  // Second pass: build hierarchy
  for (const note of notes) {
    const item = noteMap.get(note.id)!
    const parentId = note.data?.parent_note_id

    if (parentId && noteMap.has(parentId)) {
      noteMap.get(parentId)!.children.push(item)
    } else {
      rootItems.push(item)
    }
  }

  // Sort by name
  const sortItems = (items: NoteTreeItem[]): NoteTreeItem[] => {
    return items
      .sort((a, b) => a.note.name.localeCompare(b.note.name))
      .map((item) => ({
        ...item,
        children: sortItems(item.children),
      }))
  }

  return sortItems(rootItems)
}
