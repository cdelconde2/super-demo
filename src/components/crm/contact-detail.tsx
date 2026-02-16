"use client"

import { useState } from "react"
import { 
  ArrowLeft, Mail, Phone, Building2, Calendar, DollarSign, 
  Activity, FileText, GitBranch, Edit, Send, Clock,
  CheckCircle2, Users, AlertCircle, Tag, MoreHorizontal,
  MessageSquare, Briefcase, Globe, Linkedin, Twitter
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { Contact } from "./crm-entity-list"

// ============================================================================
// Types
// ============================================================================

interface ContactDetailProps {
  contact: Contact
  onBack: () => void
}

interface ActivityItem {
  id: string
  type: "email" | "call" | "meeting" | "note" | "deal"
  title: string
  description: string
  date: string
  icon: typeof Mail
  color: string
}

interface Deal {
  id: string
  name: string
  value: number
  stage: string
  probability: number
  expectedClose: string
}

// ============================================================================
// Helper Functions
// ============================================================================

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

// ============================================================================
// Status Config
// ============================================================================

const statusConfig = {
  customer: { color: "bg-emerald-100 text-emerald-700 border-emerald-200", icon: CheckCircle2, label: "Customer" },
  qualified: { color: "bg-blue-100 text-blue-700 border-blue-200", icon: Users, label: "Qualified" },
  lead: { color: "bg-slate-100 text-slate-700 border-slate-200", icon: Clock, label: "Lead" },
  churned: { color: "bg-red-100 text-red-700 border-red-200", icon: AlertCircle, label: "Churned" },
}

// ============================================================================
// Demo Data
// ============================================================================

function generateDemoActivity(contact: Contact): ActivityItem[] {
  const activities: ActivityItem[] = [
    {
      id: "1",
      type: "email",
      title: "Sent follow-up email",
      description: `Discussed Super platform benefits with ${contact.name}`,
      date: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      icon: Mail,
      color: "text-blue-500 bg-blue-100",
    },
    {
      id: "2",
      type: "meeting",
      title: "Demo call completed",
      description: "Presented full product walkthrough and answered questions",
      date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
      icon: Calendar,
      color: "text-violet-500 bg-violet-100",
    },
    {
      id: "3",
      type: "note",
      title: "Added internal note",
      description: "Very interested in the AI features. Follow up next week.",
      date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
      icon: FileText,
      color: "text-amber-500 bg-amber-100",
    },
    {
      id: "4",
      type: "call",
      title: "Discovery call",
      description: "Initial conversation about their tech stack and pain points",
      date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
      icon: Phone,
      color: "text-emerald-500 bg-emerald-100",
    },
  ]
  return activities
}

function generateDemoDeals(contact: Contact): Deal[] {
  if (!contact.dealValue) return []
  
  return [
    {
      id: "1",
      name: `${contact.company || contact.name} - Enterprise License`,
      value: contact.dealValue,
      stage: contact.status === "customer" ? "Closed Won" : "Negotiation",
      probability: contact.status === "customer" ? 100 : 75,
      expectedClose: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString(),
    },
  ]
}

// ============================================================================
// Sub-components
// ============================================================================

function ActivityTimeline({ activities }: { activities: ActivityItem[] }) {
  return (
    <div className="space-y-4">
      {activities.map((activity, index) => {
        const Icon = activity.icon
        return (
          <div key={activity.id} className="flex gap-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${activity.color}`}>
              <Icon className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="font-medium text-slate-900">{activity.title}</span>
                <span className="text-xs text-slate-500">{formatDate(activity.date)}</span>
              </div>
              <p className="text-sm text-slate-600 mt-0.5">{activity.description}</p>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function DealsList({ deals }: { deals: Deal[] }) {
  if (deals.length === 0) {
    return (
      <div className="text-center py-8">
        <Briefcase className="h-12 w-12 text-slate-300 mx-auto mb-3" />
        <p className="text-slate-500">No deals yet</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {deals.map((deal) => (
        <Card key={deal.id} className="hover:shadow-sm transition-shadow cursor-pointer">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium text-slate-900">{deal.name}</span>
              <span className="font-semibold text-emerald-600">{formatCurrency(deal.value)}</span>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                {deal.stage}
              </Badge>
              <span className="text-slate-500">{deal.probability}% probability</span>
              <span className="text-slate-500">Close: {formatDate(deal.expectedClose)}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function NotesSection() {
  const notes = [
    {
      id: "1",
      content: "Very interested in the AI-powered features. Main pain point is managing multiple tools for their team of 50+. Budget approved for Q1.",
      author: "You",
      date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    },
    {
      id: "2",
      content: "Initial discovery: Currently using 8 different SaaS tools. Looking to consolidate. Decision maker is the VP of Operations.",
      author: "You",
      date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
    },
  ]

  return (
    <div className="space-y-3">
      {notes.map((note) => (
        <Card key={note.id}>
          <CardContent className="p-4">
            <p className="text-slate-700">{note.content}</p>
            <div className="flex items-center gap-2 mt-3 text-xs text-slate-500">
              <span>{note.author}</span>
              <span>•</span>
              <span>{formatDate(note.date)}</span>
            </div>
          </CardContent>
        </Card>
      ))}
      <Button variant="outline" className="w-full mt-2">
        <FileText className="h-4 w-4 mr-2" />
        Add Note
      </Button>
    </div>
  )
}

function RelationshipsSection({ contact }: { contact: Contact }) {
  const relationships = contact.company
    ? [
        {
          id: "1",
          type: "Company",
          name: contact.company,
          icon: Building2,
          color: "text-emerald-500 bg-emerald-100",
        },
      ]
    : []

  if (relationships.length === 0) {
    return (
      <div className="text-center py-8">
        <GitBranch className="h-12 w-12 text-slate-300 mx-auto mb-3" />
        <p className="text-slate-500">No relationships yet</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {relationships.map((rel) => {
        const Icon = rel.icon
        return (
          <Card key={rel.id} className="hover:shadow-sm transition-shadow cursor-pointer">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${rel.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <div className="font-medium text-slate-900">{rel.name}</div>
                <div className="text-xs text-slate-500">{rel.type}</div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

// ============================================================================
// Main Component
// ============================================================================

export function ContactDetail({ contact, onBack }: ContactDetailProps) {
  const [activeTab, setActiveTab] = useState("activity")
  const status = statusConfig[contact.status]
  const StatusIcon = status.icon
  
  const activities = generateDemoActivity(contact)
  const deals = generateDemoDeals(contact)

  return (
    <div className="flex h-full bg-slate-50">
      {/* Sidebar */}
      <div className="w-80 bg-white border-r border-slate-200 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-slate-200">
          <Button variant="ghost" size="sm" onClick={onBack} className="mb-4 -ml-2">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Contacts
          </Button>
          
          <div className="flex flex-col items-center text-center">
            <div className="w-20 h-20 rounded-full bg-blue-500 flex items-center justify-center text-white text-2xl font-semibold mb-3">
              {getInitials(contact.name)}
            </div>
            <h2 className="text-xl font-semibold text-slate-900">{contact.name}</h2>
            {contact.title && (
              <p className="text-sm text-slate-500">{contact.title}</p>
            )}
            <div className="mt-3">
              <Badge variant="secondary" className={`gap-1 ${status.color} border`}>
                <StatusIcon className="h-3 w-3" />
                {status.label}
              </Badge>
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div className="p-4 space-y-3">
          <h3 className="text-xs font-medium text-slate-500 uppercase tracking-wider">Contact Info</h3>
          
          <div className="space-y-2">
            <a 
              href={`mailto:${contact.email}`}
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors group"
            >
              <Mail className="h-4 w-4 text-slate-400 group-hover:text-blue-500" />
              <span className="text-sm text-slate-700 group-hover:text-blue-600">{contact.email}</span>
            </a>
            
            {contact.phone && (
              <a 
                href={`tel:${contact.phone}`}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors group"
              >
                <Phone className="h-4 w-4 text-slate-400 group-hover:text-blue-500" />
                <span className="text-sm text-slate-700 group-hover:text-blue-600">{contact.phone}</span>
              </a>
            )}
            
            {contact.company && (
              <div className="flex items-center gap-3 p-2 rounded-lg">
                <Building2 className="h-4 w-4 text-slate-400" />
                <span className="text-sm text-slate-700">{contact.company}</span>
              </div>
            )}
          </div>
        </div>

        {/* Tags */}
        {contact.tags && contact.tags.length > 0 && (
          <div className="px-4 pb-4">
            <h3 className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Tags</h3>
            <div className="flex flex-wrap gap-1.5">
              {contact.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="bg-slate-100">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-auto p-4 border-t border-slate-200 space-y-2">
          <Button className="w-full bg-emerald-500 hover:bg-emerald-600" size="sm">
            <Send className="h-4 w-4 mr-2" />
            Send Email
          </Button>
          <Button variant="outline" className="w-full" size="sm">
            <Calendar className="h-4 w-4 mr-2" />
            Schedule Meeting
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Stats Bar */}
        <div className="bg-white border-b border-slate-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              {contact.dealValue && (
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-slate-400" />
                  <span className="text-sm text-slate-500">Deal Value:</span>
                  <span className="font-semibold text-slate-900">{formatCurrency(contact.dealValue)}</span>
                </div>
              )}
              {contact.lastContact && (
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  <span className="text-sm text-slate-500">Last Contact:</span>
                  <span className="font-medium text-slate-700">{formatDate(contact.lastContact)}</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
              <Button variant="outline" size="sm">
                <Mail className="h-4 w-4 mr-2" />
                Email
              </Button>
              <Button variant="outline" size="sm">
                <Phone className="h-4 w-4 mr-2" />
                Call
              </Button>
            </div>
          </div>
        </div>

        {/* Tabs Content */}
        <div className="flex-1 overflow-auto p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6">
              <TabsTrigger value="activity" className="gap-2">
                <Activity className="h-4 w-4" />
                Activity
              </TabsTrigger>
              <TabsTrigger value="deals" className="gap-2">
                <DollarSign className="h-4 w-4" />
                Deals
              </TabsTrigger>
              <TabsTrigger value="notes" className="gap-2">
                <FileText className="h-4 w-4" />
                Notes
              </TabsTrigger>
              <TabsTrigger value="relationships" className="gap-2">
                <GitBranch className="h-4 w-4" />
                Relationships
              </TabsTrigger>
            </TabsList>

            <TabsContent value="activity">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Activity Timeline</CardTitle>
                  <CardDescription>Recent events for this contact</CardDescription>
                </CardHeader>
                <CardContent>
                  <ActivityTimeline activities={activities} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="deals">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">Deals</CardTitle>
                    <CardDescription>Active and closed deals</CardDescription>
                  </div>
                  <Button size="sm" className="bg-emerald-500 hover:bg-emerald-600">
                    New Deal
                  </Button>
                </CardHeader>
                <CardContent>
                  <DealsList deals={deals} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notes">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Notes</CardTitle>
                  <CardDescription>Internal notes about this contact</CardDescription>
                </CardHeader>
                <CardContent>
                  <NotesSection />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="relationships">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Relationships</CardTitle>
                  <CardDescription>Connected entities</CardDescription>
                </CardHeader>
                <CardContent>
                  <RelationshipsSection contact={contact} />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
