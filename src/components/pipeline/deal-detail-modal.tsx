"use client"

import { useState } from "react"
import { X, Building2, User, DollarSign, Calendar, Percent, Tag, Clock, Mail, Phone, FileText, MessageSquare, History, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { Deal, PipelineStage } from "@/lib/pipeline/types"
import { PIPELINE_STAGES, formatCurrency } from "@/lib/pipeline/types"

// ============================================================================
// Simple Markdown Renderer
// ============================================================================

function renderSimpleMarkdown(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/__(.+?)__/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/_([^_]+)_/g, '<em>$1</em>')
    .replace(/\n/g, '<br />')
}

// ============================================================================
// Types
// ============================================================================

interface DealDetailModalProps {
  deal: Deal
  onClose: () => void
  onSave?: (deal: Deal) => void
}

interface ActivityItem {
  id: string
  type: "note" | "email" | "call" | "meeting" | "stage_change"
  title: string
  description?: string
  date: string
  user?: string
}

// ============================================================================
// Demo Activity Data
// ============================================================================

function generateDemoActivity(deal: Deal): ActivityItem[] {
  const activities: ActivityItem[] = [
    {
      id: "1",
      type: "stage_change",
      title: `Moved to ${deal.stage.replace(/_/g, " ")}`,
      date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
      user: "Sarah Chen"
    },
    {
      id: "2",
      type: "meeting",
      title: "Discovery call completed",
      description: "Discussed requirements and timeline. They're looking to consolidate 5+ tools into one platform.",
      date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
      user: "Sarah Chen"
    },
    {
      id: "3",
      type: "email",
      title: "Follow-up email sent",
      description: "Sent proposal deck and pricing options",
      date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4).toISOString(),
      user: "Sarah Chen"
    },
    {
      id: "4",
      type: "note",
      title: "Internal note",
      description: "Key decision maker is the VP of Operations. They have budget approval for Q1.",
      date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6).toISOString(),
      user: "Michael Park"
    },
    {
      id: "5",
      type: "call",
      title: "Initial outreach call",
      description: "Left voicemail, will follow up via email",
      date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
      user: "Sarah Chen"
    },
  ]
  
  return activities
}

// ============================================================================
// Stage Badge Component
// ============================================================================

const stageColors: Record<string, { bg: string; text: string; border: string }> = {
  discovery: { bg: "bg-slate-100", text: "text-slate-700", border: "border-slate-200" },
  proposal: { bg: "bg-blue-100", text: "text-blue-700", border: "border-blue-200" },
  negotiation: { bg: "bg-violet-100", text: "text-violet-700", border: "border-violet-200" },
  closed_won: { bg: "bg-emerald-100", text: "text-emerald-700", border: "border-emerald-200" },
  closed_lost: { bg: "bg-red-100", text: "text-red-700", border: "border-red-200" },
}

function StageBadge({ stage }: { stage: string }) {
  const colors = stageColors[stage] || stageColors.discovery
  const stageLabel = PIPELINE_STAGES.find(s => s.id === stage)?.label || stage.replace(/_/g, " ")
  
  return (
    <Badge 
      variant="secondary" 
      className={cn("capitalize", colors.bg, colors.text, "border", colors.border)}
    >
      {stageLabel}
    </Badge>
  )
}

// ============================================================================
// Activity Icon
// ============================================================================

function ActivityIcon({ type }: { type: ActivityItem["type"] }) {
  const iconClass = "h-4 w-4"
  
  switch (type) {
    case "note":
      return <FileText className={cn(iconClass, "text-amber-500")} />
    case "email":
      return <Mail className={cn(iconClass, "text-blue-500")} />
    case "call":
      return <Phone className={cn(iconClass, "text-emerald-500")} />
    case "meeting":
      return <MessageSquare className={cn(iconClass, "text-violet-500")} />
    case "stage_change":
      return <History className={cn(iconClass, "text-slate-500")} />
    default:
      return <Clock className={cn(iconClass, "text-slate-400")} />
  }
}

// ============================================================================
// Main Component
// ============================================================================

export function DealDetailModal({ deal, onClose, onSave }: DealDetailModalProps) {
  const [editedDeal, setEditedDeal] = useState<Deal>(deal)
  const [activeTab, setActiveTab] = useState<"details" | "activity">("details")
  
  const activities = generateDemoActivity(deal)
  
  const handleFieldChange = (field: string, value: any) => {
    setEditedDeal(prev => ({
      ...prev,
      data: {
        ...prev.data,
        [field]: value
      }
    }))
  }
  
  const handleStageChange = (newStage: string) => {
    setEditedDeal(prev => ({
      ...prev,
      stage: newStage as Deal["stage"]
    }))
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-xl shadow-2xl w-[1000px] max-h-[85vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-4">
            <div>
              <Input
                value={editedDeal.name}
                onChange={(e) => setEditedDeal(prev => ({ ...prev, name: e.target.value }))}
                className="text-xl font-bold border-0 p-0 h-auto bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
              />
              <div className="flex items-center gap-2 mt-1">
                <StageBadge stage={editedDeal.stage} />
                {editedDeal.data?.company && (
                  <span className="text-sm text-slate-500 flex items-center gap-1">
                    <Building2 className="h-3 w-3" />
                    {editedDeal.data.company}
                  </span>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              onClick={() => {
                onSave?.(editedDeal)
                onClose()
              }}
              className="bg-emerald-500 hover:bg-emerald-600 text-white"
            >
              Save Changes
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={onClose}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        {/* Tabs */}
        <div className="flex border-b border-slate-200 px-6">
          <button
            onClick={() => setActiveTab("details")}
            className={cn(
              "px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors",
              activeTab === "details" 
                ? "border-emerald-500 text-emerald-600" 
                : "border-transparent text-slate-500 hover:text-slate-700"
            )}
          >
            Details
          </button>
          <button
            onClick={() => setActiveTab("activity")}
            className={cn(
              "px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors",
              activeTab === "activity" 
                ? "border-emerald-500 text-emerald-600" 
                : "border-transparent text-slate-500 hover:text-slate-700"
            )}
          >
            Activity ({activities.length})
          </button>
        </div>
        
        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === "details" ? (
            <div className="grid grid-cols-2 gap-8">
              {/* Left Column - Deal Info */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-medium text-slate-500 mb-3">Deal Information</h3>
                  <div className="space-y-4">
                    {/* Stage */}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">Stage</label>
                      <div className="flex gap-1.5 flex-wrap">
                        {PIPELINE_STAGES.map(stage => (
                          <button
                            key={stage.id}
                            onClick={() => handleStageChange(stage.id)}
                            className={cn(
                              "px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors",
                              editedDeal.stage === stage.id
                                ? cn(stageColors[stage.id].bg, stageColors[stage.id].text, stageColors[stage.id].border)
                                : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                            )}
                          >
                            {stage.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    {/* Value */}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        <DollarSign className="inline h-3 w-3 mr-1" />
                        Deal Value
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
                        <Input
                          type="number"
                          value={editedDeal.data?.value || ""}
                          onChange={(e) => handleFieldChange("value", parseInt(e.target.value) || 0)}
                          className="pl-7"
                          placeholder="100,000"
                        />
                      </div>
                    </div>
                    
                    {/* Probability */}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        <Percent className="inline h-3 w-3 mr-1" />
                        Probability
                      </label>
                      <div className="flex items-center gap-3">
                        <Input
                          type="number"
                          min={0}
                          max={100}
                          value={editedDeal.data?.probability || ""}
                          onChange={(e) => handleFieldChange("probability", parseInt(e.target.value) || 0)}
                          className="w-24"
                          placeholder="50"
                        />
                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className={cn(
                              "h-full rounded-full transition-all",
                              (editedDeal.data?.probability || 0) >= 70 ? "bg-emerald-500" :
                              (editedDeal.data?.probability || 0) >= 40 ? "bg-blue-500" :
                              "bg-slate-400"
                            )}
                            style={{ width: `${editedDeal.data?.probability || 0}%` }}
                          />
                        </div>
                      </div>
                    </div>
                    
                    {/* Expected Close */}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        <Calendar className="inline h-3 w-3 mr-1" />
                        Expected Close
                      </label>
                      <Input
                        type="date"
                        value={editedDeal.data?.expectedClose?.split("T")[0] || ""}
                        onChange={(e) => handleFieldChange("expectedClose", e.target.value)}
                      />
                    </div>
                    
                    {/* Source */}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">Source</label>
                      <Input
                        value={editedDeal.data?.source || ""}
                        onChange={(e) => handleFieldChange("source", e.target.value)}
                        placeholder="e.g. Website, Referral, Cold Outreach"
                      />
                    </div>
                  </div>
                </div>
                
                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
                  <textarea
                    value={editedDeal.data?.description || ""}
                    onChange={(e) => handleFieldChange("description", e.target.value)}
                    placeholder="Add notes about this deal..."
                    className="w-full min-h-[150px] p-3 rounded-lg border border-slate-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
              
              {/* Right Column - Contact Info */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-medium text-slate-500 mb-3">Contact Information</h3>
                  <div className="space-y-4">
                    {/* Company */}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        <Building2 className="inline h-3 w-3 mr-1" />
                        Company
                      </label>
                      <Input
                        value={editedDeal.data?.company || ""}
                        onChange={(e) => handleFieldChange("company", e.target.value)}
                        placeholder="Company name"
                      />
                    </div>
                    
                    {/* Contact Name */}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        <User className="inline h-3 w-3 mr-1" />
                        Contact Name
                      </label>
                      <Input
                        value={editedDeal.data?.contactName || ""}
                        onChange={(e) => handleFieldChange("contactName", e.target.value)}
                        placeholder="Primary contact"
                      />
                    </div>
                    
                    {/* Contact Email */}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        <Mail className="inline h-3 w-3 mr-1" />
                        Email
                      </label>
                      <Input
                        type="email"
                        value={editedDeal.data?.contactEmail || ""}
                        onChange={(e) => handleFieldChange("contactEmail", e.target.value)}
                        placeholder="email@company.com"
                      />
                    </div>
                    
                    {/* Tags */}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        <Tag className="inline h-3 w-3 mr-1" />
                        Tags
                      </label>
                      <div className="flex flex-wrap gap-1.5 p-2 min-h-[40px] rounded-lg border border-slate-200 bg-slate-50">
                        {editedDeal.data?.tags?.map((tag, i) => (
                          <Badge key={i} variant="secondary" className="bg-white border border-slate-200">
                            {tag}
                          </Badge>
                        ))}
                        {(!editedDeal.data?.tags || editedDeal.data.tags.length === 0) && (
                          <span className="text-xs text-slate-400">No tags</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Quick Stats */}
                <div>
                  <h3 className="text-sm font-medium text-slate-500 mb-3">Quick Stats</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <div className="text-xs text-slate-500">Weighted Value</div>
                      <div className="text-lg font-semibold text-slate-900">
                        {formatCurrency((editedDeal.data?.value || 0) * (editedDeal.data?.probability || 0) / 100)}
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <div className="text-xs text-slate-500">Days in Stage</div>
                      <div className="text-lg font-semibold text-slate-900">
                        {Math.floor((Date.now() - new Date(editedDeal.updated_at).getTime()) / (1000 * 60 * 60 * 24))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Activity Tab */
            <div className="max-w-2xl">
              {/* Add Activity */}
              <div className="flex gap-3 mb-6 p-4 bg-slate-50 rounded-lg border border-slate-200">
                <textarea
                  placeholder="Add a note, log a call, or record an activity..."
                  className="flex-1 p-2 rounded border border-slate-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  rows={2}
                />
                <div className="flex flex-col gap-1">
                  <Button size="sm" className="bg-emerald-500 hover:bg-emerald-600 text-white">
                    Add Note
                  </Button>
                  <Button size="sm" variant="outline">
                    Log Call
                  </Button>
                </div>
              </div>
              
              {/* Activity Timeline */}
              <div className="space-y-4">
                {activities.map((activity, index) => (
                  <div key={activity.id} className="flex gap-3">
                    {/* Timeline Line */}
                    <div className="flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
                        <ActivityIcon type={activity.type} />
                      </div>
                      {index < activities.length - 1 && (
                        <div className="w-px flex-1 bg-slate-200 mt-2" />
                      )}
                    </div>
                    
                    {/* Activity Content */}
                    <div className="flex-1 pb-4">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-sm text-slate-900">{activity.title}</h4>
                        <span className="text-xs text-slate-400">{formatDate(activity.date)}</span>
                      </div>
                      {activity.description && (
                        <p className="text-sm text-slate-600 mt-1">{activity.description}</p>
                      )}
                      {activity.user && (
                        <span className="text-xs text-slate-400 mt-1 inline-block">by {activity.user}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
