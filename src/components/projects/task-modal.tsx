"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { X, Save, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Task } from "@/lib/projects/types"
import { TASK_COLUMNS, TASK_PRIORITIES } from "@/lib/projects/types"

// ============================================================================
// Types
// ============================================================================

interface TaskModalProps {
  task?: Task | null
  defaultStatus?: string
  onSave: (data: TaskFormData) => void
  onClose: () => void
  onDelete?: () => void
  saving?: boolean
}

export interface TaskFormData {
  name: string
  description: string
  status: string
  priority: string
  dueDate: string
  assignee: string
  tags: string
}

// ============================================================================
// Color Styles
// ============================================================================

const buttonSelectColors: Record<string, { selected: string; default: string }> = {
  emerald: {
    selected: "border-emerald-400 bg-emerald-50 text-emerald-700",
    default: "border-slate-200 hover:border-slate-300 text-slate-600",
  },
  blue: {
    selected: "border-blue-400 bg-blue-50 text-blue-700",
    default: "border-slate-200 hover:border-slate-300 text-slate-600",
  },
  slate: {
    selected: "border-slate-400 bg-slate-100 text-slate-700",
    default: "border-slate-200 hover:border-slate-300 text-slate-600",
  },
  violet: {
    selected: "border-violet-400 bg-violet-50 text-violet-700",
    default: "border-slate-200 hover:border-slate-300 text-slate-600",
  },
  amber: {
    selected: "border-amber-400 bg-amber-50 text-amber-700",
    default: "border-slate-200 hover:border-slate-300 text-slate-600",
  },
  red: {
    selected: "border-red-400 bg-red-50 text-red-700",
    default: "border-slate-200 hover:border-slate-300 text-slate-600",
  },
}

// ============================================================================
// Main Component
// ============================================================================

export function TaskModal({
  task,
  defaultStatus = "backlog",
  onSave,
  onClose,
  onDelete,
  saving = false,
}: TaskModalProps) {
  const [formData, setFormData] = useState<TaskFormData>({
    name: task?.name || "",
    description: task?.data?.description || "",
    status: task?.status || defaultStatus,
    priority: task?.data?.priority || "medium",
    dueDate: task?.data?.dueDate || "",
    assignee: task?.data?.assignee || "",
    tags: task?.data?.tags?.join(", ") || "",
  })

  const isEditing = !!task?.id

  const handleChange = (field: keyof TaskFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.name.trim()) {
      onSave(formData)
    }
  }

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("keydown", handleEscape)
    return () => document.removeEventListener("keydown", handleEscape)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">
            {isEditing ? "Edit Task" : "Create Task"}
          </h2>
          <Button variant="ghost" size="sm" onClick={onClose} className="h-8 w-8 p-0">
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Task Name */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">
                Task Name <span className="text-red-500">*</span>
              </label>
              <Input
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
                placeholder="Enter task name..."
                className="h-12 text-lg font-semibold"
                autoFocus
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => handleChange("description", e.target.value)}
                placeholder="Add a description..."
                rows={3}
                className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
              />
            </div>

            {/* Status */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Status</label>
              <div className="flex flex-wrap gap-2">
                {TASK_COLUMNS.map((col) => {
                  const isSelected = formData.status === col.id
                  const colors = buttonSelectColors[col.color]
                  return (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => handleChange("status", col.id)}
                      className={cn(
                        "px-3 py-1.5 text-sm rounded-md border transition-colors",
                        isSelected ? colors.selected : colors.default
                      )}
                    >
                      {col.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Priority */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Priority</label>
              <div className="flex flex-wrap gap-2">
                {TASK_PRIORITIES.map((priority) => {
                  const isSelected = formData.priority === priority.value
                  const colors = buttonSelectColors[priority.color]
                  return (
                    <button
                      key={priority.value}
                      type="button"
                      onClick={() => handleChange("priority", priority.value)}
                      className={cn(
                        "px-3 py-1.5 text-sm rounded-md border transition-colors",
                        isSelected ? colors.selected : colors.default
                      )}
                    >
                      {priority.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Due Date */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Due Date</label>
              <Input
                type="date"
                value={formData.dueDate}
                onChange={(e) => handleChange("dueDate", e.target.value)}
                className="h-10"
              />
            </div>

            {/* Assignee */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Assignee</label>
              <Input
                value={formData.assignee}
                onChange={(e) => handleChange("assignee", e.target.value)}
                placeholder="Enter assignee name..."
                className="h-10"
              />
            </div>

            {/* Tags */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Tags</label>
              <Input
                value={formData.tags}
                onChange={(e) => handleChange("tags", e.target.value)}
                placeholder="Comma-separated tags..."
                className="h-10"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-slate-50">
            <div>
              {isEditing && onDelete && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onDelete}
                  disabled={saving}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </Button>
              )}
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving || !formData.name.trim()}
                className="bg-blue-500 hover:bg-blue-600"
              >
                <Save className="h-4 w-4 mr-2" />
                {saving ? "Saving..." : isEditing ? "Save Changes" : "Create Task"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
