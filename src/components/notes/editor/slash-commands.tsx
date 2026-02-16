"use client"

import { useState, useEffect, useCallback, forwardRef, useImperativeHandle } from "react"
import { Extension } from "@tiptap/core"
import Suggestion, { SuggestionOptions, SuggestionProps } from "@tiptap/suggestion"
import { ReactRenderer } from "@tiptap/react"
import tippy, { Instance as TippyInstance } from "tippy.js"
import {
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Code,
  Minus,
  CheckSquare,
  Hash,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"

// ============================================================================
// Types
// ============================================================================

type CommandCategory = "insert" | "format"

interface CommandItem {
  id: string
  title: string
  description: string
  icon: LucideIcon
  category: CommandCategory
  command: (props: { 
    editor: SuggestionProps["editor"]
    range: SuggestionProps["range"]
  }) => void
}

// ============================================================================
// Commands List
// ============================================================================

const COMMANDS: CommandItem[] = [
  {
    id: "reference",
    title: "# Reference",
    description: "Link to another note",
    icon: Hash,
    category: "insert",
    command: ({ editor, range }) => {
      // Delete the slash command and insert # to trigger reference popup
      editor.chain().focus().deleteRange(range).insertContent("#").run()
    },
  },
  {
    id: "tasks",
    title: "Tasks",
    description: "Checkbox list",
    icon: CheckSquare,
    category: "insert",
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleTaskList().run()
    },
  },
  {
    id: "heading1",
    title: "Heading 1",
    description: "Large heading",
    icon: Heading1,
    category: "format",
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).setNode("heading", { level: 1 }).run()
    },
  },
  {
    id: "heading2",
    title: "Heading 2",
    description: "Medium heading",
    icon: Heading2,
    category: "format",
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).setNode("heading", { level: 2 }).run()
    },
  },
  {
    id: "heading3",
    title: "Heading 3",
    description: "Small heading",
    icon: Heading3,
    category: "format",
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).setNode("heading", { level: 3 }).run()
    },
  },
  {
    id: "bulletList",
    title: "Bullets",
    description: "Bulleted list",
    icon: List,
    category: "format",
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleBulletList().run()
    },
  },
  {
    id: "numberedList",
    title: "Numbers",
    description: "Numbered list",
    icon: ListOrdered,
    category: "format",
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleOrderedList().run()
    },
  },
  {
    id: "quote",
    title: "Quote",
    description: "Blockquote",
    icon: Quote,
    category: "format",
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleBlockquote().run()
    },
  },
  {
    id: "codeBlock",
    title: "Code",
    description: "Code block",
    icon: Code,
    category: "format",
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleCodeBlock().run()
    },
  },
  {
    id: "divider",
    title: "Divider",
    description: "Horizontal line",
    icon: Minus,
    category: "format",
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).setHorizontalRule().run()
    },
  },
]

// ============================================================================
// Command List Component
// ============================================================================

interface CommandListProps {
  items: CommandItem[]
  command: (item: CommandItem) => void
}

interface CommandListRef {
  onKeyDown: (props: { event: KeyboardEvent }) => boolean
}

const CommandList = forwardRef<CommandListRef, CommandListProps>(
  ({ items, command }, ref) => {
    const [selectedIndex, setSelectedIndex] = useState(0)

    // Group items by category
    const insertItems = items.filter(item => item.category === "insert")
    const formatItems = items.filter(item => item.category === "format")
    const orderedItems = [...insertItems, ...formatItems]

    const selectItem = useCallback(
      (index: number) => {
        const item = orderedItems[index]
        if (item) {
          command(item)
        }
      },
      [command, orderedItems]
    )

    useImperativeHandle(ref, () => ({
      onKeyDown: ({ event }) => {
        if (event.key === "ArrowUp") {
          setSelectedIndex((prev) => (prev - 1 + orderedItems.length) % orderedItems.length)
          return true
        }

        if (event.key === "ArrowDown") {
          setSelectedIndex((prev) => (prev + 1) % orderedItems.length)
          return true
        }

        if (event.key === "Enter") {
          selectItem(selectedIndex)
          return true
        }

        return false
      },
    }))

    useEffect(() => {
      setSelectedIndex(0)
    }, [items])

    if (items.length === 0) {
      return (
        <div className="px-3 py-2 text-sm text-slate-500">
          No commands found
        </div>
      )
    }

    const getGlobalIndex = (item: CommandItem) => orderedItems.findIndex(i => i.id === item.id)

    const renderItem = (item: CommandItem) => {
      const Icon = item.icon
      const globalIndex = getGlobalIndex(item)
      return (
        <button
          type="button"
          key={item.id}
          onMouseDown={(e) => {
            e.preventDefault()
            e.stopPropagation()
            selectItem(globalIndex)
          }}
          className={cn(
            "flex items-center gap-2 px-2.5 py-2 text-left transition-colors cursor-pointer rounded-md w-full",
            selectedIndex === globalIndex
              ? "bg-blue-50 text-blue-900"
              : "hover:bg-slate-50 text-slate-700"
          )}
        >
          <div
            className={cn(
              "w-7 h-7 rounded-md flex items-center justify-center shrink-0",
              selectedIndex === globalIndex
                ? "bg-blue-100 text-blue-600"
                : "bg-slate-100 text-slate-500"
            )}
          >
            <Icon className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-medium truncate">{item.title}</div>
            <div className="text-[10px] text-slate-400 truncate">{item.description}</div>
          </div>
        </button>
      )
    }

    return (
      <div className="flex p-1.5 gap-1">
        {/* Insert Column */}
        {insertItems.length > 0 && (
          <div className="flex flex-col min-w-[140px]">
            <div className="px-2 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
              Insert
            </div>
            {insertItems.map(renderItem)}
          </div>
        )}
        
        {/* Format Column */}
        {formatItems.length > 0 && (
          <div className="flex flex-col min-w-[140px] border-l border-slate-100 pl-1">
            <div className="px-2 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
              Format
            </div>
            {formatItems.map(renderItem)}
          </div>
        )}
      </div>
    )
  }
)

CommandList.displayName = "CommandList"

// ============================================================================
// Suggestion Options
// ============================================================================

const suggestionOptions: Omit<SuggestionOptions<CommandItem>, "editor"> = {
  char: "/",
  items: ({ query }) => {
    return COMMANDS.filter((item) =>
      item.title.toLowerCase().includes(query.toLowerCase())
    )
  },
  render: () => {
    let component: ReactRenderer<CommandListRef>
    let popup: TippyInstance[]

    return {
      onStart: (props) => {
        component = new ReactRenderer(CommandList, {
          props,
          editor: props.editor,
        })

        if (!props.clientRect) {
          return
        }

        const wrapper = document.createElement("div")
        wrapper.className = "bg-white rounded-lg shadow-lg border border-slate-200 overflow-hidden"
        wrapper.style.pointerEvents = "auto"
        wrapper.appendChild(component.element)

        popup = tippy("body", {
          getReferenceClientRect: props.clientRect as () => DOMRect,
          appendTo: () => document.body,
          content: wrapper,
          showOnCreate: true,
          interactive: true,
          trigger: "manual",
          placement: "bottom-start",
          arrow: false,
          offset: [0, 8],
          zIndex: 9999,
        })
      },

      onUpdate(props) {
        component.updateProps(props)

        if (!props.clientRect) {
          return
        }

        popup[0].setProps({
          getReferenceClientRect: props.clientRect as () => DOMRect,
        })
      },

      onKeyDown(props) {
        if (props.event.key === "Escape") {
          popup[0].hide()
          return true
        }

        return component.ref?.onKeyDown(props) ?? false
      },

      onExit() {
        popup[0].destroy()
        component.destroy()
      },
    }
  },
}

// ============================================================================
// Extension
// ============================================================================

export const SlashCommands = Extension.create({
  name: "slashCommands",

  addOptions() {
    return {
      suggestion: suggestionOptions,
    }
  },

  addProseMirrorPlugins() {
    return [
      Suggestion({
        editor: this.editor,
        ...this.options.suggestion,
        command: ({ editor, range, props }: { editor: SuggestionProps["editor"]; range: SuggestionProps["range"]; props: CommandItem }) => {
          props.command({ editor, range })
        },
      }),
    ]
  },
})
