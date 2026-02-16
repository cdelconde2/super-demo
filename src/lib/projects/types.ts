// Project and Task Types for Demo

export interface ProjectData {
  description?: string
  progress?: number
  taskCount?: number
  [key: string]: unknown
}

export interface Project {
  id: string
  name: string
  status: string
  created_at: string
  updated_at: string
  data: ProjectData
}

export interface TaskData {
  description?: string
  priority?: "low" | "medium" | "high" | "urgent"
  dueDate?: string
  assignee?: string
  tags?: string[]
  parentId?: string // Project ID
  order?: string
  [key: string]: unknown
}

export interface Task {
  id: string
  name: string
  status: "backlog" | "in_progress" | "review" | "done"
  created_at: string
  updated_at: string
  data: TaskData
}

// Kanban column configuration
export interface KanbanColumn {
  id: string
  label: string
  color: "slate" | "blue" | "violet" | "emerald" | "amber" | "red"
}

export const TASK_COLUMNS: KanbanColumn[] = [
  { id: "backlog", label: "Backlog", color: "slate" },
  { id: "in_progress", label: "In Progress", color: "blue" },
  { id: "review", label: "Review", color: "violet" },
  { id: "done", label: "Done", color: "emerald" },
]

export const TASK_PRIORITIES = [
  { value: "low", label: "Low", color: "slate" },
  { value: "medium", label: "Medium", color: "blue" },
  { value: "high", label: "High", color: "amber" },
  { value: "urgent", label: "Urgent", color: "red" },
] as const

// Helper to calculate project progress
export function calculateProjectProgress(tasks: Task[]): number {
  if (tasks.length === 0) return 0
  const doneTasks = tasks.filter(t => t.status === "done").length
  return Math.round((doneTasks / tasks.length) * 100)
}
