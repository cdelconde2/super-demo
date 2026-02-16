"use client"

import { useState, useEffect } from "react"
import {
  DndContext,
  DragOverlay,
  pointerWithin,
  rectIntersection,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
  type CollisionDetection,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Plus, Calendar, MoreHorizontal, Loader2, Flag, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import type { Task, KanbanColumn } from "@/lib/projects/types"
import { TASK_COLUMNS } from "@/lib/projects/types"

// ============================================================================
// Simple Markdown Renderer
// ============================================================================

function renderSimpleMarkdown(text: string): string {
  return text
    // Bold: **text** or __text__
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/__(.+?)__/g, '<strong>$1</strong>')
    // Italic: *text* or _text_
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/_([^_]+)_/g, '<em>$1</em>')
    // Line breaks
    .replace(/\n/g, '<br />')
}

// ============================================================================
// Types
// ============================================================================

interface KanbanBoardProps {
  tasks: Task[]
  onTaskMove?: (taskId: string, newStatus: string) => void
  onTaskClick?: (task: Task) => void
  onAddTask?: (status: string) => void
  onTaskAction?: (action: string, task: Task) => void
}

// ============================================================================
// Color Classes
// ============================================================================

const colorClasses = {
  emerald: { bg: "bg-emerald-500", text: "text-emerald-700", light: "bg-emerald-50", border: "border-emerald-200" },
  blue: { bg: "bg-blue-500", text: "text-blue-700", light: "bg-blue-50", border: "border-blue-200" },
  slate: { bg: "bg-slate-500", text: "text-slate-700", light: "bg-slate-50", border: "border-slate-200" },
  violet: { bg: "bg-violet-500", text: "text-violet-700", light: "bg-violet-50", border: "border-violet-200" },
  amber: { bg: "bg-amber-500", text: "text-amber-700", light: "bg-amber-50", border: "border-amber-200" },
  red: { bg: "bg-red-500", text: "text-red-700", light: "bg-red-50", border: "border-red-200" },
}

// Custom collision detection
const createKanbanCollisionDetection = (columnIds: string[]): CollisionDetection => {
  return (args) => {
    const pointerCollisions = pointerWithin(args)
    const columnCollision = pointerCollisions.find(
      collision => columnIds.includes(String(collision.id))
    )
    
    if (columnCollision) {
      const itemsInColumn = args.droppableContainers.filter(
        container => !columnIds.includes(String(container.id))
      )
      const itemCollisions = rectIntersection({
        ...args,
        droppableContainers: itemsInColumn,
      })
      
      if (itemCollisions.length > 0) {
        return itemCollisions
      }
      return [columnCollision]
    }
    
    return rectIntersection(args)
  }
}

// ============================================================================
// Task Card Component
// ============================================================================

interface TaskCardProps {
  task: Task
  onAction?: (action: string) => void
  isDragging?: boolean
}

function TaskCard({ task, onAction, isDragging }: TaskCardProps) {
  const priority = task.data?.priority
  const dueDate = task.data?.dueDate
  const tags = task.data?.tags
  const assignee = task.data?.assignee
  const isDone = task.status === "done"

  // Priority badge
  let priorityBadge = null
  if (priority && priority !== "medium") {
    const priorityConfig = {
      urgent: { icon: AlertCircle, color: "red", label: "Urgent" },
      high: { icon: Flag, color: "amber", label: "High" },
      low: { icon: null, color: "slate", label: "Low" },
    }[priority]
    
    if (priorityConfig) {
      const PriorityIcon = priorityConfig.icon
      const colors = colorClasses[priorityConfig.color as keyof typeof colorClasses]
      priorityBadge = (
        <Badge 
          variant="secondary" 
          className={cn("gap-1 text-xs", colors.light, colors.text, "border", colors.border)}
        >
          {PriorityIcon && <PriorityIcon className="h-3 w-3" />}
          {priorityConfig.label}
        </Badge>
      )
    }
  }

  // Done badge
  const doneBadge = isDone ? (
    <Badge 
      variant="secondary" 
      className="gap-1 text-xs bg-emerald-50 text-emerald-700 border border-emerald-200"
    >
      ✓ Done
    </Badge>
  ) : null

  // Assignee initials
  let avatar = null
  if (assignee) {
    const initials = assignee.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
    avatar = (
      <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 text-[10px] font-medium">
        {initials}
      </div>
    )
  }

  return (
    <div
      className={cn(
        "bg-white rounded-lg border border-slate-200 p-3 shadow-sm hover:shadow-md transition-shadow group select-none",
        isDragging && "shadow-lg ring-2 ring-blue-500"
      )}
    >
      <div className="flex items-start gap-2">
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-sm text-slate-900">{task.name}</h4>
          {task.data?.description && (
            <p 
              className="text-xs text-slate-500 mt-1.5 line-clamp-3 leading-relaxed [&_strong]:font-semibold [&_strong]:text-slate-700 [&_em]:italic"
              dangerouslySetInnerHTML={{ __html: renderSimpleMarkdown(task.data.description) }}
            />
          )}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => e.stopPropagation()}
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onAction?.("edit"); }}>Edit</DropdownMenuItem>
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onAction?.("duplicate"); }}>Duplicate</DropdownMenuItem>
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onAction?.("delete"); }} className="text-red-600">Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      
      {/* Tags */}
      {tags && tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {tags.slice(0, 3).map((tag, i) => (
            <span key={i} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
              {tag}
            </span>
          ))}
          {tags.length > 3 && (
            <span className="text-[10px] text-slate-400">+{tags.length - 3}</span>
          )}
        </div>
      )}
      
      {/* Footer */}
      <div className="flex items-center justify-between mt-3">
        <div className="flex items-center gap-2">
          {doneBadge}
          {!isDone && priorityBadge}
          {dueDate && (
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <Calendar className="h-3 w-3" />
              {new Date(dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
            </div>
          )}
        </div>
        {avatar}
      </div>
    </div>
  )
}

// ============================================================================
// Sortable Card Wrapper
// ============================================================================

interface SortableCardProps {
  task: Task
  onClick?: () => void
  onAction?: (action: string) => void
}

function SortableCard({ task, onClick, onAction }: SortableCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    touchAction: "none",
  }

  const handleClick = () => {
    if (!isDragging) {
      onClick?.()
    }
  }

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className="cursor-grab active:cursor-grabbing touch-none"
      onClick={handleClick}
      {...attributes}
      {...listeners}
    >
      <TaskCard 
        task={task} 
        onAction={onAction}
        isDragging={isDragging}
      />
    </div>
  )
}

// ============================================================================
// Kanban Column Component
// ============================================================================

interface KanbanColumnProps {
  column: KanbanColumn
  tasks: Task[]
  onTaskClick?: (task: Task) => void
  onAddTask?: () => void
  onTaskAction?: (action: string, task: Task) => void
}

function KanbanColumnComponent({ 
  column, 
  tasks, 
  onTaskClick,
  onAddTask,
  onTaskAction,
}: KanbanColumnProps) {
  const colors = colorClasses[column.color]
  
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  })
  
  return (
    <div 
      ref={setNodeRef}
      className={cn(
        "flex flex-col w-72 flex-shrink-0 rounded-xl h-full transition-colors",
        isOver ? "bg-blue-50 ring-2 ring-inset ring-blue-400" : "bg-slate-50"
      )}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between p-3 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <div className={cn("w-2 h-2 rounded-full", colors.bg)} />
          <h3 className="font-medium text-sm text-slate-700">{column.label}</h3>
          <span className="text-xs text-slate-400 bg-slate-200 px-1.5 py-0.5 rounded-full">
            {tasks.length}
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0"
          onClick={onAddTask}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      
      {/* Cards container */}
      <div className="flex-1 overflow-y-auto p-2 min-h-0 flex flex-col">
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-2">
            {tasks.map((task) => (
              <SortableCard
                key={task.id}
                task={task}
                onClick={() => onTaskClick?.(task)}
                onAction={(action) => onTaskAction?.(action, task)}
              />
            ))}
          </div>
        </SortableContext>
        
        {/* Empty state */}
        <div className={cn("flex-1 min-h-[120px] flex flex-col", tasks.length === 0 && "items-center justify-center")}>
          {tasks.length === 0 && (
            <p className="text-sm text-slate-400">Drop here</p>
          )}
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// Main Kanban Board Component
// ============================================================================

export function KanbanBoard({
  tasks,
  onTaskMove,
  onTaskClick,
  onAddTask,
  onTaskAction,
}: KanbanBoardProps) {
  const [isMounted, setIsMounted] = useState(false)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [originalColumn, setOriginalColumn] = useState<string | null>(null)
  
  // Group tasks by status
  const groupTasksByColumn = (tasksToGroup: Task[]): Record<string, Task[]> => {
    const grouped: Record<string, Task[]> = {}
    TASK_COLUMNS.forEach(col => {
      grouped[col.id] = []
    })
    tasksToGroup.forEach(task => {
      const status = task.status || "backlog"
      if (grouped[status]) {
        grouped[status].push(task)
      } else {
        grouped["backlog"].push(task)
      }
    })
    return grouped
  }
  
  const [tasksByColumn, setTasksByColumn] = useState<Record<string, Task[]>>(() => groupTasksByColumn(tasks))

  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Sync when tasks prop changes
  useEffect(() => {
    if (!activeId) {
      setTasksByColumn(groupTasksByColumn(tasks))
    }
  }, [tasks, activeId])

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const activeTask = activeId ? tasks.find(t => t.id === activeId) : null
  const columnIds = TASK_COLUMNS.map(c => c.id)

  const findColumn = (id: string): string | null => {
    if (columnIds.includes(id)) return id
    for (const [columnId, columnTasks] of Object.entries(tasksByColumn)) {
      if (columnTasks.some(task => task.id === id)) {
        return columnId
      }
    }
    return null
  }

  const handleDragStart = (event: DragStartEvent) => {
    const id = String(event.active.id)
    setActiveId(id)
    setOriginalColumn(findColumn(id))
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!over) return

    const activeColumn = findColumn(String(active.id))
    const overColumn = findColumn(String(over.id))

    if (!activeColumn || !overColumn || activeColumn === overColumn) {
      return
    }

    setTasksByColumn(prev => {
      const activeItems = [...prev[activeColumn]]
      const overItems = [...prev[overColumn]]

      const activeIndex = activeItems.findIndex(t => t.id === active.id)
      const [movedItem] = activeItems.splice(activeIndex, 1)

      const overIndex = overItems.findIndex(t => t.id === over.id)
      if (overIndex === -1) {
        overItems.push(movedItem)
      } else {
        overItems.splice(overIndex, 0, movedItem)
      }

      return {
        ...prev,
        [activeColumn]: activeItems,
        [overColumn]: overItems,
      }
    })
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    const startColumn = originalColumn
    setActiveId(null)
    setOriginalColumn(null)

    if (!over || !startColumn) return

    const currentColumn = findColumn(String(active.id))
    const targetColumn = findColumn(String(over.id))

    if (!currentColumn || !targetColumn) return

    if (startColumn !== targetColumn) {
      onTaskMove?.(String(active.id), targetColumn)
    } else if (currentColumn === targetColumn) {
      const columnTasks = tasksByColumn[currentColumn]
      const oldIndex = columnTasks.findIndex(t => t.id === active.id)
      const newIndex = columnTasks.findIndex(t => t.id === over.id)

      if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
        setTasksByColumn(prev => ({
          ...prev,
          [currentColumn]: arrayMove(prev[currentColumn], oldIndex, newIndex),
        }))
      }
    }
  }

  // Calculate totals
  const totalTasks = tasks.length
  const columnCounts = TASK_COLUMNS.map(col => ({
    ...col,
    count: tasksByColumn[col.id]?.length || 0
  }))

  return (
    <div className="flex flex-col h-full">
      {/* Kanban Board */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden p-4 bg-slate-100">
        {!isMounted ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={createKanbanCollisionDetection(columnIds)}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            <div className="flex gap-4 h-full items-stretch">
              {TASK_COLUMNS.map(column => (
                <KanbanColumnComponent
                  key={column.id}
                  column={column}
                  tasks={tasksByColumn[column.id] || []}
                  onTaskClick={onTaskClick}
                  onAddTask={() => onAddTask?.(column.id)}
                  onTaskAction={onTaskAction}
                />
              ))}
            </div>

            <DragOverlay>
              {activeTask && (
                <TaskCard task={activeTask} isDragging />
              )}
            </DragOverlay>
          </DndContext>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-4 py-2 bg-white border-t border-slate-200">
        <div className="flex items-center gap-4">
          {columnCounts.map(col => (
            <div key={col.id} className="flex items-center gap-1.5 text-xs text-slate-500">
              <div className={cn("w-2 h-2 rounded-full", colorClasses[col.color].bg)} />
              <span>{col.count} {col.label.toLowerCase()}</span>
            </div>
          ))}
        </div>
        <div className="text-xs text-slate-500">
          {totalTasks} total {totalTasks === 1 ? "task" : "tasks"}
        </div>
      </div>
    </div>
  )
}
