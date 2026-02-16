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
import { 
  Plus, Calendar, MoreHorizontal, Loader2, Building2, 
  DollarSign, User, TrendingUp, ChevronRight
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import type { Deal, PipelineStage } from "@/lib/pipeline/types"
import { PIPELINE_STAGES, formatCurrency } from "@/lib/pipeline/types"

// ============================================================================
// Types
// ============================================================================

interface PipelineKanbanProps {
  deals: Deal[]
  onDealMove?: (dealId: string, newStage: string) => void
  onDealClick?: (deal: Deal) => void
  onAddDeal?: (stage: string) => void
  onDealAction?: (action: string, deal: Deal) => void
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
  teal: { bg: "bg-teal-500", text: "text-teal-700", light: "bg-teal-50", border: "border-teal-200" },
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
// Deal Card Component
// ============================================================================

interface DealCardProps {
  deal: Deal
  onAction?: (action: string) => void
  isDragging?: boolean
}

function DealCard({ deal, onAction, isDragging }: DealCardProps) {
  const company = deal.data?.company
  const contactName = deal.data?.contactName
  const value = deal.data?.value || 0
  const probability = deal.data?.probability || 0
  const expectedClose = deal.data?.expectedClose
  const isWon = deal.stage === "closed_won"

  return (
    <div
      className={cn(
        "bg-white rounded-lg border border-slate-200 p-3 shadow-sm hover:shadow-md transition-shadow group select-none",
        isDragging && "shadow-lg ring-2 ring-emerald-500",
        isWon && "border-emerald-200 bg-emerald-50/30"
      )}
    >
      {/* Deal Name */}
      <div className="flex items-start gap-2">
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-sm text-slate-900 truncate">{deal.name}</h4>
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
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onAction?.("view"); }}>
              View Details
            </DropdownMenuItem>
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onAction?.("edit"); }}>
              Edit
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onAction?.("addNote"); }}>
              Add Note
            </DropdownMenuItem>
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onAction?.("schedule"); }}>
              Schedule Activity
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={(e) => { e.stopPropagation(); onAction?.("delete"); }} 
              className="text-red-600"
            >
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Company & Contact */}
      {(company || contactName) && (
        <div className="mt-2 space-y-0.5">
          {company && (
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Building2 className="h-3 w-3 text-slate-400" />
              <span className="truncate">{company}</span>
            </div>
          )}
          {contactName && (
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <User className="h-3 w-3 text-slate-400" />
              <span className="truncate">{contactName}</span>
            </div>
          )}
        </div>
      )}
      
      {/* Value & Probability */}
      <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-100">
        <div className="flex items-center gap-1">
          <DollarSign className="h-3.5 w-3.5 text-emerald-600" />
          <span className="text-sm font-semibold text-emerald-600">
            {formatCurrency(value, true)}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          {expectedClose && (
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <Calendar className="h-3 w-3" />
              {new Date(expectedClose).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
            </div>
          )}
          <Badge 
            variant="secondary" 
            className={cn(
              "text-xs",
              probability >= 70 ? "bg-emerald-100 text-emerald-700" :
              probability >= 40 ? "bg-blue-100 text-blue-700" :
              "bg-slate-100 text-slate-600"
            )}
          >
            {probability}%
          </Badge>
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// Sortable Card Wrapper
// ============================================================================

interface SortableCardProps {
  deal: Deal
  onClick?: () => void
  onAction?: (action: string) => void
}

function SortableCard({ deal, onClick, onAction }: SortableCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: deal.id })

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
      <DealCard 
        deal={deal} 
        onAction={onAction}
        isDragging={isDragging}
      />
    </div>
  )
}

// ============================================================================
// Pipeline Column Component
// ============================================================================

interface PipelineColumnProps {
  stage: PipelineStage
  deals: Deal[]
  onDealClick?: (deal: Deal) => void
  onAddDeal?: () => void
  onDealAction?: (action: string, deal: Deal) => void
}

function PipelineColumn({ 
  stage, 
  deals, 
  onDealClick,
  onAddDeal,
  onDealAction,
}: PipelineColumnProps) {
  const colors = colorClasses[stage.color]
  const totalValue = deals.reduce((sum, d) => sum + (d.data.value || 0), 0)
  const weightedValue = deals.reduce((sum, d) => {
    const prob = d.data.probability || stage.probability
    return sum + ((d.data.value || 0) * prob / 100)
  }, 0)
  
  const { setNodeRef, isOver } = useDroppable({
    id: stage.id,
  })
  
  return (
    <div 
      ref={setNodeRef}
      className={cn(
        "flex flex-col w-80 flex-shrink-0 rounded-xl h-full transition-colors",
        isOver ? "bg-emerald-50 ring-2 ring-inset ring-emerald-400" : "bg-slate-50"
      )}
    >
      {/* Column Header */}
      <div className="p-3 border-b border-slate-200">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <div className={cn("w-2 h-2 rounded-full", colors.bg)} />
            <h3 className="font-medium text-sm text-slate-700">{stage.label}</h3>
            <span className="text-xs text-slate-400 bg-slate-200 px-1.5 py-0.5 rounded-full">
              {deals.length}
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0"
            onClick={onAddDeal}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="font-medium text-slate-700">{formatCurrency(totalValue, true)}</span>
          <ChevronRight className="h-3 w-3" />
          <span className="text-emerald-600">{formatCurrency(weightedValue, true)} weighted</span>
        </div>
      </div>
      
      {/* Cards container */}
      <div className="flex-1 overflow-y-auto p-2 min-h-0 flex flex-col">
        <SortableContext items={deals.map(d => d.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-2">
            {deals.map((deal) => (
              <SortableCard
                key={deal.id}
                deal={deal}
                onClick={() => onDealClick?.(deal)}
                onAction={(action) => onDealAction?.(action, deal)}
              />
            ))}
          </div>
        </SortableContext>
        
        {/* Empty state */}
        <div className={cn("flex-1 min-h-[120px] flex flex-col", deals.length === 0 && "items-center justify-center")}>
          {deals.length === 0 && (
            <div className="text-center">
              <p className="text-sm text-slate-400">No deals</p>
              <p className="text-xs text-slate-300 mt-1">Drop here or add new</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// Main Pipeline Kanban Component
// ============================================================================

export function PipelineKanban({
  deals,
  onDealMove,
  onDealClick,
  onAddDeal,
  onDealAction,
}: PipelineKanbanProps) {
  const [isMounted, setIsMounted] = useState(false)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [originalColumn, setOriginalColumn] = useState<string | null>(null)
  
  // Group deals by stage
  const groupDealsByStage = (dealsToGroup: Deal[]): Record<string, Deal[]> => {
    const grouped: Record<string, Deal[]> = {}
    PIPELINE_STAGES.forEach(stage => {
      grouped[stage.id] = []
    })
    dealsToGroup.forEach(deal => {
      const stage = deal.stage || "discovery"
      if (grouped[stage]) {
        grouped[stage].push(deal)
      } else {
        grouped["discovery"].push(deal)
      }
    })
    return grouped
  }
  
  const [dealsByStage, setDealsByStage] = useState<Record<string, Deal[]>>(() => groupDealsByStage(deals))

  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Sync when deals prop changes
  useEffect(() => {
    if (!activeId) {
      setDealsByStage(groupDealsByStage(deals))
    }
  }, [deals, activeId])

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

  const activeDeal = activeId ? deals.find(d => d.id === activeId) : null
  const stageIds = PIPELINE_STAGES.map(s => s.id)

  const findStage = (id: string): string | null => {
    if (stageIds.includes(id)) return id
    for (const [stageId, stageDeals] of Object.entries(dealsByStage)) {
      if (stageDeals.some(deal => deal.id === id)) {
        return stageId
      }
    }
    return null
  }

  const handleDragStart = (event: DragStartEvent) => {
    const id = String(event.active.id)
    setActiveId(id)
    setOriginalColumn(findStage(id))
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!over) return

    const activeStage = findStage(String(active.id))
    const overStage = findStage(String(over.id))

    if (!activeStage || !overStage || activeStage === overStage) {
      return
    }

    setDealsByStage(prev => {
      const activeItems = [...prev[activeStage]]
      const overItems = [...prev[overStage]]

      const activeIndex = activeItems.findIndex(d => d.id === active.id)
      const [movedItem] = activeItems.splice(activeIndex, 1)

      const overIndex = overItems.findIndex(d => d.id === over.id)
      if (overIndex === -1) {
        overItems.push(movedItem)
      } else {
        overItems.splice(overIndex, 0, movedItem)
      }

      return {
        ...prev,
        [activeStage]: activeItems,
        [overStage]: overItems,
      }
    })
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    const startStage = originalColumn
    setActiveId(null)
    setOriginalColumn(null)

    if (!over || !startStage) return

    const currentStage = findStage(String(active.id))
    const targetStage = findStage(String(over.id))

    if (!currentStage || !targetStage) return

    if (startStage !== targetStage) {
      onDealMove?.(String(active.id), targetStage)
    } else if (currentStage === targetStage) {
      const stageDeals = dealsByStage[currentStage]
      const oldIndex = stageDeals.findIndex(d => d.id === active.id)
      const newIndex = stageDeals.findIndex(d => d.id === over.id)

      if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
        setDealsByStage(prev => ({
          ...prev,
          [currentStage]: arrayMove(prev[currentStage], oldIndex, newIndex),
        }))
      }
    }
  }

  // Calculate totals
  const totalDeals = deals.length
  const totalValue = deals.reduce((sum, d) => sum + (d.data.value || 0), 0)
  const wonDeals = deals.filter(d => d.stage === "closed_won")
  const wonValue = wonDeals.reduce((sum, d) => sum + (d.data.value || 0), 0)

  return (
    <div className="flex flex-col h-full">
      {/* Stats Bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-slate-200">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-slate-400" />
            <span className="text-sm text-slate-500">Pipeline:</span>
            <span className="font-semibold text-slate-900">{formatCurrency(totalValue)}</span>
          </div>
          <div className="flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-emerald-500" />
            <span className="text-sm text-slate-500">Won:</span>
            <span className="font-semibold text-emerald-600">{formatCurrency(wonValue)}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-500">{totalDeals} deals</span>
          </div>
        </div>
        
        <Button 
          size="sm" 
          className="gap-2 bg-emerald-500 hover:bg-emerald-600 text-white"
          onClick={() => onAddDeal?.("discovery")}
        >
          <Plus className="h-3.5 w-3.5" />
          New Deal
        </Button>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden p-4 bg-slate-100">
        {!isMounted ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={createKanbanCollisionDetection(stageIds)}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            <div className="flex gap-4 h-full items-stretch">
              {PIPELINE_STAGES.map(stage => (
                <PipelineColumn
                  key={stage.id}
                  stage={stage}
                  deals={dealsByStage[stage.id] || []}
                  onDealClick={onDealClick}
                  onAddDeal={() => onAddDeal?.(stage.id)}
                  onDealAction={onDealAction}
                />
              ))}
            </div>

            <DragOverlay>
              {activeDeal && (
                <DealCard deal={activeDeal} isDragging />
              )}
            </DragOverlay>
          </DndContext>
        )}
      </div>
    </div>
  )
}
