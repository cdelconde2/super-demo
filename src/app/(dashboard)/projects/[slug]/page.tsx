"use client"

import { useState, useEffect, useCallback, use } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, Plus, FolderKanban } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useDemoSync, useSystemData } from "@/lib/demo-sync"
import { KanbanBoard, TaskModal, type TaskFormData } from "@/components/projects"
import type { Project, Task } from "@/lib/projects/types"
import { calculateProjectProgress } from "@/lib/projects/types"

// ============================================================================
// Helpers
// ============================================================================

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .substring(0, 80)
}

function findProjectBySlug(projects: Project[], slug: string): Project | undefined {
  return projects.find(p => generateSlug(p.name) === slug)
}

// ============================================================================
// Main Component
// ============================================================================

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>
}

export default function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const resolvedParams = use(params)
  const router = useRouter()
  const { cache } = useDemoSync()
  const { data: projectsData, loading: loadingProjects } = useSystemData("projects")
  const { data: tasksData, loading: loadingTasks } = useSystemData("tasks")

  const [project, setProject] = useState<Project | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [defaultStatus, setDefaultStatus] = useState("backlog")
  const [saving, setSaving] = useState(false)

  // Find project by slug
  useEffect(() => {
    if (projectsData?.entities) {
      const projects = projectsData.entities as unknown as Project[]
      const found = findProjectBySlug(projects, resolvedParams.slug)
      setProject(found || null)
    }
  }, [projectsData, resolvedParams.slug])

  // Filter tasks for this project
  useEffect(() => {
    if (tasksData?.entities && project) {
      const allTasks = tasksData.entities as unknown as Task[]
      const projectTasks = allTasks.filter(t => t.data?.parentId === project.id)
      setTasks(projectTasks)
    }
  }, [tasksData, project])

  // Save tasks to cache
  const saveTasksToCache = useCallback(async (updatedTasks: Task[]) => {
    if (!cache || !tasksData) return

    // Merge with other tasks not belonging to this project
    const allTasks = tasksData.entities as unknown as Task[]
    const otherTasks = allTasks.filter(t => t.data?.parentId !== project?.id)
    const mergedTasks = [...otherTasks, ...updatedTasks]

    await cache.saveSystemData("tasks", {
      activated: true,
      config: tasksData.config || null,
      entities: mergedTasks as unknown as import("@/lib/types").Entity[],
      total: mergedTasks.length,
    })
  }, [cache, tasksData, project?.id])

  // Update project progress
  const updateProjectProgress = useCallback(async (projectTasks: Task[]) => {
    if (!cache || !projectsData || !project) return

    const progress = calculateProjectProgress(projectTasks)
    const taskCount = projectTasks.length

    const allProjects = projectsData.entities as unknown as Project[]
    const updatedProjects = allProjects.map(p =>
      p.id === project.id
        ? { ...p, data: { ...p.data, progress, taskCount } }
        : p
    )

    await cache.saveSystemData("projects", {
      activated: true,
      config: projectsData.config || null,
      entities: updatedProjects as unknown as import("@/lib/types").Entity[],
      total: updatedProjects.length,
    })
  }, [cache, projectsData, project])

  // Handle task move (drag & drop)
  const handleTaskMove = useCallback(async (taskId: string, newStatus: string) => {
    const updatedTasks = tasks.map(t =>
      t.id === taskId
        ? { ...t, status: newStatus as Task["status"], updated_at: new Date().toISOString() }
        : t
    )
    setTasks(updatedTasks)
    await saveTasksToCache(updatedTasks)
    await updateProjectProgress(updatedTasks)
  }, [tasks, saveTasksToCache, updateProjectProgress])

  // Handle task click (edit)
  const handleTaskClick = useCallback((task: Task) => {
    setEditingTask(task)
    setModalOpen(true)
  }, [])

  // Handle add task
  const handleAddTask = useCallback((status: string) => {
    setDefaultStatus(status)
    setEditingTask(null)
    setModalOpen(true)
  }, [])

  // Handle task action (edit, duplicate, delete)
  const handleTaskAction = useCallback(async (action: string, task: Task) => {
    if (action === "edit") {
      setEditingTask(task)
      setModalOpen(true)
    } else if (action === "duplicate") {
      const newTask: Task = {
        ...task,
        id: crypto.randomUUID(),
        name: `${task.name} (copy)`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      const updatedTasks = [...tasks, newTask]
      setTasks(updatedTasks)
      await saveTasksToCache(updatedTasks)
      await updateProjectProgress(updatedTasks)
    } else if (action === "delete") {
      if (!confirm("Are you sure you want to delete this task?")) return
      const updatedTasks = tasks.filter(t => t.id !== task.id)
      setTasks(updatedTasks)
      await saveTasksToCache(updatedTasks)
      await updateProjectProgress(updatedTasks)
    }
  }, [tasks, saveTasksToCache, updateProjectProgress])

  // Handle save task
  const handleSaveTask = useCallback(async (formData: TaskFormData) => {
    if (!project) return

    setSaving(true)
    try {
      const tags = formData.tags
        ? formData.tags.split(",").map(t => t.trim()).filter(Boolean)
        : []

      if (editingTask) {
        // Update existing task
        const updatedTask: Task = {
          ...editingTask,
          name: formData.name,
          status: formData.status as Task["status"],
          updated_at: new Date().toISOString(),
          data: {
            ...editingTask.data,
            description: formData.description || undefined,
            priority: formData.priority as Task["data"]["priority"],
            dueDate: formData.dueDate || undefined,
            assignee: formData.assignee || undefined,
            tags: tags.length > 0 ? tags : undefined,
          },
        }
        const updatedTasks = tasks.map(t => t.id === editingTask.id ? updatedTask : t)
        setTasks(updatedTasks)
        await saveTasksToCache(updatedTasks)
        await updateProjectProgress(updatedTasks)
      } else {
        // Create new task
        const newTask: Task = {
          id: crypto.randomUUID(),
          name: formData.name,
          status: formData.status as Task["status"],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          data: {
            parentId: project.id,
            description: formData.description || undefined,
            priority: formData.priority as Task["data"]["priority"],
            dueDate: formData.dueDate || undefined,
            assignee: formData.assignee || undefined,
            tags: tags.length > 0 ? tags : undefined,
          },
        }
        const updatedTasks = [...tasks, newTask]
        setTasks(updatedTasks)
        await saveTasksToCache(updatedTasks)
        await updateProjectProgress(updatedTasks)
      }

      setModalOpen(false)
      setEditingTask(null)
    } finally {
      setSaving(false)
    }
  }, [project, editingTask, tasks, saveTasksToCache, updateProjectProgress])

  // Handle delete task
  const handleDeleteTask = useCallback(async () => {
    if (!editingTask) return
    if (!confirm("Are you sure you want to delete this task?")) return

    const updatedTasks = tasks.filter(t => t.id !== editingTask.id)
    setTasks(updatedTasks)
    await saveTasksToCache(updatedTasks)
    await updateProjectProgress(updatedTasks)
    setModalOpen(false)
    setEditingTask(null)
  }, [editingTask, tasks, saveTasksToCache, updateProjectProgress])

  // Loading state
  if (loadingProjects || loadingTasks) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-600 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-slate-500">Loading project...</p>
        </div>
      </div>
    )
  }

  // Project not found
  if (!project) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <FolderKanban className="w-8 h-8 text-slate-400" />
          </div>
          <h2 className="text-lg font-semibold text-slate-800 mb-2">Project not found</h2>
          <p className="text-sm text-slate-500 mb-4">The project you're looking for doesn't exist.</p>
          <Button onClick={() => router.push("/projects")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Projects
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => router.push("/projects")}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-xl font-semibold text-slate-900">{project.name}</h1>
            {project.data?.description && (
              <p className="text-sm text-slate-500">{project.data.description}</p>
            )}
          </div>
        </div>
        <Button onClick={() => handleAddTask("backlog")} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Task
        </Button>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 overflow-hidden">
        <KanbanBoard
          tasks={tasks}
          onTaskMove={handleTaskMove}
          onTaskClick={handleTaskClick}
          onAddTask={handleAddTask}
          onTaskAction={handleTaskAction}
        />
      </div>

      {/* Task Modal */}
      {modalOpen && (
        <TaskModal
          task={editingTask}
          defaultStatus={defaultStatus}
          onSave={handleSaveTask}
          onClose={() => {
            setModalOpen(false)
            setEditingTask(null)
          }}
          onDelete={editingTask ? handleDeleteTask : undefined}
          saving={saving}
        />
      )}
    </div>
  )
}
