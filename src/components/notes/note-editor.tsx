"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useEditor, EditorContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import Placeholder from "@tiptap/extension-placeholder"
import TaskList from "@tiptap/extension-task-list"
import TaskItem from "@tiptap/extension-task-item"
import LinkExtension from "@tiptap/extension-link"
import {
  Bold,
  Italic,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Code,
  Quote,
  Undo,
  Redo,
  CheckSquare,
  Minus,
  Plus,
  Hash,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { Note } from "@/lib/notes/types"
import { SlashCommands } from "./editor/slash-commands"
import { MentionExtension, type MentionItem } from "./editor/mention-extension"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"

// ============================================================================
// Types
// ============================================================================

interface NoteEditorProps {
  note: Note
  notes: Note[] // All notes for reference search
  onUpdate: (updates: { name?: string; data?: Record<string, unknown> }) => void
  onNavigateToNote?: (noteId: string) => void
  saving?: boolean
}

// ============================================================================
// Toolbar Button
// ============================================================================

interface ToolbarButtonProps {
  onClick: () => void
  isActive?: boolean
  disabled?: boolean
  title: string
  children: React.ReactNode
}

function ToolbarButton({ onClick, isActive, disabled, title, children }: ToolbarButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={cn(
        "p-2 rounded-lg transition-colors",
        isActive
          ? "bg-slate-200 text-slate-900"
          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
        disabled && "opacity-50 cursor-not-allowed"
      )}
    >
      {children}
    </button>
  )
}

// ============================================================================
// Extract Title from Content
// ============================================================================

function extractFirstH1Text(html: string): string | null {
  if (!html || html.trim() === "") return null
  
  const h1Match = html.match(/<h1[^>]*>(.*?)<\/h1>/i)
  if (h1Match && h1Match[1]) {
    const text = h1Match[1].replace(/<[^>]*>/g, "").trim()
    if (text.length > 0) {
      return text.substring(0, 100)
    }
  }
  return null
}

// ============================================================================
// Main Component
// ============================================================================

export function NoteEditor({ note, notes, onUpdate, onNavigateToNote, saving }: NoteEditorProps) {
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const lastSavedContentRef = useRef<string>("")
  const editorContainerRef = useRef<HTMLDivElement>(null)
  
  // Keep a stable reference to onNavigateToNote for use in extensions
  const onNavigateToNoteRef = useRef(onNavigateToNote)
  onNavigateToNoteRef.current = onNavigateToNote
  
  // Stable callback wrapper that uses the ref
  const handleNavigateToNote = useCallback((noteId: string) => {
    onNavigateToNoteRef.current?.(noteId)
  }, [])

  // Search notes for # references
  const searchNotes = useCallback((query: string): MentionItem[] => {
    const lowerQuery = query.toLowerCase()
    return notes
      .filter(n => 
        n.id !== note.id && // Don't show current note
        n.name.toLowerCase().includes(lowerQuery)
      )
      .slice(0, 10)
      .map(n => ({
        id: n.id,
        type: "note",
        label: n.name,
      }))
  }, [notes, note.id])

  // Initialize editor
  const editor = useEditor({
    immediatelyRender: false, // Avoid SSR hydration mismatch
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Placeholder.configure({
        placeholder: ({ node }) => {
          if (node.type.name === "heading" && node.attrs.level === 1) {
            return "Note title..."
          }
          return "Start writing, use / for commands..."
        },
        showOnlyWhenEditable: true,
        showOnlyCurrent: false,
      }),
      TaskList,
      TaskItem.configure({
        nested: true,
      }),
      LinkExtension.configure({
        openOnClick: true,
        HTMLAttributes: {
          class: "text-blue-600 underline cursor-pointer",
        },
      }),
      SlashCommands,
      MentionExtension.configure({
        searchNotes,
        onNavigateToNote: handleNavigateToNote,
      }),
    ],
    content: note.data?.content || "<h1></h1>",
    editorProps: {
      attributes: {
        class: "prose prose-slate max-w-none focus:outline-none min-h-[200px]",
      },
    },
    onUpdate: ({ editor }) => {
      const html = editor.getHTML()
      
      // Debounce save
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current)
      }
      
      saveTimeoutRef.current = setTimeout(() => {
        if (html !== lastSavedContentRef.current) {
          lastSavedContentRef.current = html
          
          // Extract title from first H1
          const extractedTitle = extractFirstH1Text(html)
          const updates: { name?: string; data?: Record<string, unknown> } = {
            data: {
              ...note.data,
              content: html,
            },
          }
          
          if (extractedTitle && extractedTitle !== note.name) {
            updates.name = extractedTitle
          }
          
          onUpdate(updates)
        }
      }, 1000)
    },
  })

  // Listen for mention clicks using event delegation
  useEffect(() => {
    const container = editorContainerRef.current
    if (!container) return

    const handleMentionClick = (e: MouseEvent) => {
      // Find if the click was on a mention element or its child
      const target = e.target as HTMLElement
      
      // Check for data-mention attribute (TipTap node view)
      let mentionEl = target.closest('[data-mention]') as HTMLElement | null
      
      // Also check for .mention class (in case rendered differently)
      if (!mentionEl) {
        mentionEl = target.closest('.mention') as HTMLElement | null
      }
      
      if (mentionEl) {
        const noteId = mentionEl.getAttribute('data-id')
        const noteType = mentionEl.getAttribute('data-type')
        
        if (noteType === 'note' && noteId) {
          e.preventDefault()
          e.stopPropagation()
          handleNavigateToNote(noteId)
        }
      }
    }

    // Also listen for custom events (from TipTap node views)
    const handleCustomMentionClick = (e: Event) => {
      const detail = (e as CustomEvent).detail
      if (detail.type === "note" && detail.id) {
        handleNavigateToNote(detail.id)
      }
    }

    // Use capture phase to intercept clicks before ProseMirror handles them
    container.addEventListener("click", handleMentionClick, true)
    container.addEventListener("mousedown", handleMentionClick, true)
    container.addEventListener("mention:click", handleCustomMentionClick)
    return () => {
      container.removeEventListener("click", handleMentionClick, true)
      container.removeEventListener("mousedown", handleMentionClick, true)
      container.removeEventListener("mention:click", handleCustomMentionClick)
    }
  }, [handleNavigateToNote])

  // Update content when note changes
  useEffect(() => {
    if (editor && note.data?.content) {
      const currentContent = editor.getHTML()
      if (currentContent !== note.data.content) {
        editor.commands.setContent(note.data.content)
        lastSavedContentRef.current = note.data.content
      }
    }
  }, [editor, note.id]) // Only when note ID changes

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current)
      }
    }
  }, [])

  // Insert menu handlers
  const handleInsertReference = () => {
    editor?.chain().focus().insertContent("#").run()
  }

  const handleInsertTasks = () => {
    editor?.chain().focus().toggleTaskList().run()
  }

  const handleInsertHeading = (level: 1 | 2 | 3) => {
    editor?.chain().focus().toggleHeading({ level }).run()
  }

  const handleInsertList = (type: "bullet" | "ordered") => {
    if (type === "bullet") {
      editor?.chain().focus().toggleBulletList().run()
    } else {
      editor?.chain().focus().toggleOrderedList().run()
    }
  }

  if (!editor) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-8 h-8 border-2 border-slate-200 border-t-blue-500 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Toolbar */}
      <div className="flex items-center gap-1 px-4 py-2 border-b border-slate-200 bg-slate-50/50">
        {/* Insert Menu (+ button) */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors">
              <Plus className="w-4 h-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            <DropdownMenuItem onClick={handleInsertReference}>
              <Hash className="w-4 h-4 mr-2" />
              Reference note
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleInsertTasks}>
              <CheckSquare className="w-4 h-4 mr-2" />
              Task list
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => handleInsertHeading(1)}>
              <Heading1 className="w-4 h-4 mr-2" />
              Heading 1
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleInsertHeading(2)}>
              <Heading2 className="w-4 h-4 mr-2" />
              Heading 2
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleInsertHeading(3)}>
              <Heading3 className="w-4 h-4 mr-2" />
              Heading 3
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => handleInsertList("bullet")}>
              <List className="w-4 h-4 mr-2" />
              Bullet list
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleInsertList("ordered")}>
              <ListOrdered className="w-4 h-4 mr-2" />
              Numbered list
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => editor.chain().focus().toggleBlockquote().run()}>
              <Quote className="w-4 h-4 mr-2" />
              Quote
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => editor.chain().focus().toggleCodeBlock().run()}>
              <Code className="w-4 h-4 mr-2" />
              Code block
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => editor.chain().focus().setHorizontalRule().run()}>
              <Minus className="w-4 h-4 mr-2" />
              Divider
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="w-px h-6 bg-slate-200 mx-1" />

        <div className="flex items-center gap-0.5">
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBold().run()}
            isActive={editor.isActive("bold")}
            title="Bold (⌘B)"
          >
            <Bold className="w-4 h-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleItalic().run()}
            isActive={editor.isActive("italic")}
            title="Italic (⌘I)"
          >
            <Italic className="w-4 h-4" />
          </ToolbarButton>
        </div>

        <div className="w-px h-6 bg-slate-200 mx-1" />

        <div className="flex items-center gap-0.5">
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
            isActive={editor.isActive("heading", { level: 1 })}
            title="Heading 1"
          >
            <Heading1 className="w-4 h-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            isActive={editor.isActive("heading", { level: 2 })}
            title="Heading 2"
          >
            <Heading2 className="w-4 h-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
            isActive={editor.isActive("heading", { level: 3 })}
            title="Heading 3"
          >
            <Heading3 className="w-4 h-4" />
          </ToolbarButton>
        </div>

        <div className="w-px h-6 bg-slate-200 mx-1" />

        <div className="flex items-center gap-0.5">
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            isActive={editor.isActive("bulletList")}
            title="Bullet List"
          >
            <List className="w-4 h-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            isActive={editor.isActive("orderedList")}
            title="Numbered List"
          >
            <ListOrdered className="w-4 h-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleTaskList().run()}
            isActive={editor.isActive("taskList")}
            title="Task List"
          >
            <CheckSquare className="w-4 h-4" />
          </ToolbarButton>
        </div>

        <div className="w-px h-6 bg-slate-200 mx-1" />

        <div className="flex items-center gap-0.5">
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            isActive={editor.isActive("blockquote")}
            title="Quote"
          >
            <Quote className="w-4 h-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
            isActive={editor.isActive("codeBlock")}
            title="Code Block"
          >
            <Code className="w-4 h-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().setHorizontalRule().run()}
            title="Divider"
          >
            <Minus className="w-4 h-4" />
          </ToolbarButton>
        </div>

        <div className="flex-1" />

        <div className="flex items-center gap-0.5">
          <ToolbarButton
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().undo()}
            title="Undo (⌘Z)"
          >
            <Undo className="w-4 h-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().redo()}
            title="Redo (⌘⇧Z)"
          >
            <Redo className="w-4 h-4" />
          </ToolbarButton>
        </div>

        {/* Save indicator */}
        {saving && (
          <span className="text-xs text-slate-400 ml-2">Saving...</span>
        )}
      </div>

      {/* Editor Content */}
      <div 
        className="flex-1 overflow-y-auto" 
        ref={editorContainerRef}
        onClick={(e) => {
          const target = e.target as HTMLElement
          const mentionEl = target.closest('[data-mention]') || target.closest('.mention')
          if (mentionEl) {
            const noteId = mentionEl.getAttribute('data-id')
            const noteType = mentionEl.getAttribute('data-type')
            if (noteType === 'note' && noteId) {
              e.preventDefault()
              e.stopPropagation()
              handleNavigateToNote(noteId)
            }
          }
        }}
      >
        <div className="max-w-3xl mx-auto px-8 py-8">
          {/* Note icon */}
          {note.data?.icon && (
            <div className="text-4xl mb-4">{note.data.icon}</div>
          )}
          
          <EditorContent 
            editor={editor} 
            className="[&_.ProseMirror]:min-h-[300px] [&_.ProseMirror_h1]:text-3xl [&_.ProseMirror_h1]:font-bold [&_.ProseMirror_h1]:mb-4 [&_.ProseMirror_h2]:text-2xl [&_.ProseMirror_h2]:font-semibold [&_.ProseMirror_h2]:mb-3 [&_.ProseMirror_h3]:text-xl [&_.ProseMirror_h3]:font-semibold [&_.ProseMirror_h3]:mb-2 [&_.ProseMirror_p]:mb-3 [&_.ProseMirror_ul]:list-disc [&_.ProseMirror_ul]:pl-6 [&_.ProseMirror_ul]:mb-3 [&_.ProseMirror_ol]:list-decimal [&_.ProseMirror_ol]:pl-6 [&_.ProseMirror_ol]:mb-3 [&_.ProseMirror_li]:mb-1 [&_.ProseMirror_blockquote]:border-l-4 [&_.ProseMirror_blockquote]:border-slate-300 [&_.ProseMirror_blockquote]:pl-4 [&_.ProseMirror_blockquote]:italic [&_.ProseMirror_blockquote]:text-slate-600 [&_.ProseMirror_pre]:bg-slate-100 [&_.ProseMirror_pre]:p-4 [&_.ProseMirror_pre]:rounded-lg [&_.ProseMirror_pre]:overflow-x-auto [&_.ProseMirror_code]:bg-slate-100 [&_.ProseMirror_code]:px-1 [&_.ProseMirror_code]:rounded [&_.ProseMirror_hr]:my-6 [&_.ProseMirror_hr]:border-slate-200 [&_.ProseMirror_.mention]:bg-blue-100 [&_.ProseMirror_.mention]:text-blue-700 [&_.ProseMirror_.mention]:px-1.5 [&_.ProseMirror_.mention]:py-0.5 [&_.ProseMirror_.mention]:rounded-md [&_.ProseMirror_.mention]:text-sm [&_.ProseMirror_.mention]:font-medium [&_.ProseMirror_.mention]:cursor-pointer [&_.ProseMirror_.mention]:hover:bg-blue-200"
          />
        </div>
      </div>
    </div>
  )
}
