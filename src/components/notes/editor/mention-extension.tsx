"use client"

import { useState, useEffect, useCallback, forwardRef, useImperativeHandle } from "react"
import { mergeAttributes, Node } from "@tiptap/core"
import Suggestion, { SuggestionOptions } from "@tiptap/suggestion"
import { ReactRenderer } from "@tiptap/react"
import { Plugin, PluginKey } from "@tiptap/pm/state"
import tippy, { Instance as TippyInstance } from "tippy.js"
import { FileText } from "lucide-react"
import { cn } from "@/lib/utils"

// ============================================================================
// Types
// ============================================================================

export interface MentionItem {
  id: string
  type: string
  label: string
}

export type SearchNotesFunction = (query: string) => MentionItem[]

// ============================================================================
// Mention List Component
// ============================================================================

interface MentionListProps {
  items: MentionItem[]
  command: (item: MentionItem) => void
}

interface MentionListRef {
  onKeyDown: (props: { event: KeyboardEvent }) => boolean
}

const MentionList = forwardRef<MentionListRef, MentionListProps>(
  ({ items, command }, ref) => {
    const [selectedIndex, setSelectedIndex] = useState(0)

    const selectItem = useCallback(
      (index: number) => {
        const item = items[index]
        if (item) {
          command(item)
        }
      },
      [command, items]
    )

    useImperativeHandle(ref, () => ({
      onKeyDown: ({ event }) => {
        if (event.key === "ArrowUp") {
          setSelectedIndex((prev) => (prev - 1 + items.length) % items.length)
          return true
        }

        if (event.key === "ArrowDown") {
          setSelectedIndex((prev) => (prev + 1) % items.length)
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
          No notes found
        </div>
      )
    }

    return (
      <div className="flex flex-col py-1">
        <div className="px-3 py-1.5 text-xs font-medium text-slate-500 border-b border-slate-100">
          # Link to note
        </div>
        {items.map((item, index) => (
          <button
            type="button"
            key={item.id}
            onMouseDown={(e) => {
              e.preventDefault()
              e.stopPropagation()
              selectItem(index)
            }}
            className={cn(
              "flex items-center gap-2 px-3 py-2 text-left transition-colors cursor-pointer",
              selectedIndex === index
                ? "bg-blue-50 text-blue-900"
                : "hover:bg-slate-50 text-slate-700"
            )}
          >
            <FileText className="w-4 h-4 text-slate-400" />
            <span className="text-sm font-medium truncate">{item.label}</span>
          </button>
        ))}
      </div>
    )
  }
)

MentionList.displayName = "MentionList"

// ============================================================================
// Create Suggestion Options
// ============================================================================

function createSuggestionOptions(
  searchNotes: SearchNotesFunction
): Omit<SuggestionOptions<MentionItem>, "editor"> {
  return {
    char: "#",
    pluginKey: new PluginKey("reference"),
    items: ({ query }) => {
      return searchNotes(query)
    },
    render: () => {
      let component: ReactRenderer<MentionListRef>
      let popup: TippyInstance[]

      return {
        onStart: (props) => {
          component = new ReactRenderer(MentionList, {
            props,
            editor: props.editor,
          })

          if (!props.clientRect) {
            return
          }

          const wrapper = document.createElement("div")
          wrapper.className = "bg-white rounded-lg shadow-lg border border-slate-200 overflow-hidden min-w-[200px]"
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
}

// ============================================================================
// Extension Options Interface
// ============================================================================

interface MentionExtensionOptions {
  searchNotes: SearchNotesFunction
  onNavigateToNote?: (noteId: string) => void
}

// ============================================================================
// Mention Node Extension
// ============================================================================

export const MentionExtension = Node.create<MentionExtensionOptions>({
  name: "mention",
  group: "inline",
  inline: true,
  selectable: false,
  atom: true,

  addOptions() {
    return {
      searchNotes: (): MentionItem[] => [],
      onNavigateToNote: undefined,
    }
  },

  addAttributes() {
    return {
      id: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-id"),
        renderHTML: (attributes) => ({
          "data-id": attributes.id,
        }),
      },
      type: {
        default: "note",
        parseHTML: (element) => element.getAttribute("data-type"),
        renderHTML: (attributes) => ({
          "data-type": attributes.type,
        }),
      },
      label: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-label"),
        renderHTML: (attributes) => ({
          "data-label": attributes.label,
        }),
      },
    }
  },

  parseHTML() {
    return [
      {
        tag: 'span[data-mention]',
        getAttrs: (element) => {
          if (typeof element === 'string') return false
          const el = element as HTMLElement
          return {
            id: el.getAttribute('data-id'),
            type: el.getAttribute('data-type') || 'note',
            label: el.getAttribute('data-label'),
          }
        },
      },
    ]
  },

  renderHTML({ node, HTMLAttributes }) {
    return [
      "span",
      mergeAttributes(
        {
          "data-mention": "",
          class: "mention bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-md text-sm font-medium cursor-pointer hover:bg-blue-200 transition-colors",
        },
        HTMLAttributes
      ),
      `#${node.attrs.label}`,
    ]
  },

  addKeyboardShortcuts() {
    return {
      Backspace: () =>
        this.editor.commands.command(({ tr, state }) => {
          let isMention = false
          const { selection } = state
          const { empty, anchor } = selection

          if (!empty) {
            return false
          }

          state.doc.nodesBetween(anchor - 1, anchor, (node, pos) => {
            if (node.type.name === this.name) {
              isMention = true
              tr.insertText("", pos, pos + node.nodeSize)
              return false
            }
          })

          return isMention
        }),
    }
  },

  addNodeView() {
    return ({ node, HTMLAttributes }) => {
      const dom = document.createElement("span")
      
      dom.className = "mention bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-md text-sm font-medium cursor-pointer hover:bg-blue-200 transition-colors"
      dom.setAttribute("data-mention", "")
      dom.setAttribute("data-id", node.attrs.id || "")
      dom.setAttribute("data-type", node.attrs.type || "")
      dom.setAttribute("data-label", node.attrs.label || "")
      dom.textContent = `#${node.attrs.label}`
      
      for (const [key, value] of Object.entries(HTMLAttributes)) {
        if (typeof value === "string") {
          dom.setAttribute(key, value)
        }
      }

      // Add click handler for navigation
      dom.addEventListener("click", (e) => {
        e.preventDefault()
        e.stopPropagation()
        
        const event = new CustomEvent("mention:click", {
          detail: {
            id: node.attrs.id,
            type: node.attrs.type,
            label: node.attrs.label,
          },
          bubbles: true,
        })
        dom.dispatchEvent(event)
      })

      return {
        dom,
      }
    }
  },

  addProseMirrorPlugins() {
    const { onNavigateToNote } = this.options
    
    return [
      // Click handler plugin for mention navigation
      new Plugin({
        key: new PluginKey("mentionClick"),
        props: {
          handleClick: (view, pos, event) => {
            const { state } = view
            
            // Try to find a mention node at or near the click position
            let mentionNode = null
            let mentionPos = -1
            
            // Check the node at the position
            const nodeAtPos = state.doc.nodeAt(pos)
            if (nodeAtPos?.type.name === "mention") {
              mentionNode = nodeAtPos
              mentionPos = pos
            }
            
            // Also check resolved position's parent and nearby nodes
            if (!mentionNode) {
              const $pos = state.doc.resolve(pos)
              // Check if we're inside a mention by looking at the parent
              if ($pos.parent.type.name === "mention") {
                mentionNode = $pos.parent
              }
              // Check node before position
              if (!mentionNode && pos > 0) {
                const nodeBefore = state.doc.nodeAt(pos - 1)
                if (nodeBefore?.type.name === "mention") {
                  mentionNode = nodeBefore
                }
              }
            }
            
            if (mentionNode && mentionNode.attrs.id) {
              event.preventDefault()
              
              // Dispatch custom event for the editor container to catch
              const customEvent = new CustomEvent("mention:click", {
                detail: {
                  id: mentionNode.attrs.id,
                  type: mentionNode.attrs.type,
                  label: mentionNode.attrs.label,
                },
                bubbles: true,
              })
              view.dom.dispatchEvent(customEvent)
              
              // Also call the direct handler if available
              if (onNavigateToNote && mentionNode.attrs.type === "note") {
                onNavigateToNote(mentionNode.attrs.id)
              }
              
              return true
            }
            
            return false
          },
        },
      }),
      Suggestion({
        editor: this.editor,
        ...createSuggestionOptions(this.options.searchNotes),
        command: ({ editor, range, props }) => {
          const nodeAfter = editor.view.state.selection.$to.nodeAfter
          const overrideSpace = nodeAfter?.text?.startsWith(" ")

          if (overrideSpace) {
            range.to += 1
          }

          editor
            .chain()
            .focus()
            .insertContentAt(range, [
              {
                type: this.name,
                attrs: {
                  id: props.id,
                  type: props.type,
                  label: props.label,
                },
              },
              {
                type: "text",
                text: " ",
              },
            ])
            .run()

          window.getSelection()?.collapseToEnd()
        },
      }),
    ]
  },
})
