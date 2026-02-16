"use client"

import { useState, useMemo } from "react"
import { 
  Search, Users, CheckCircle2, Clock, AlertCircle, DollarSign, 
  Mail, Phone, Building2, ChevronDown, Plus, MoreHorizontal,
  Filter, ArrowUpDown, Calendar, User
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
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

export interface Contact {
  id: string
  name: string
  email: string
  phone?: string
  company?: string
  title?: string
  status: "lead" | "qualified" | "customer" | "churned"
  dealValue?: number
  lastContact?: string
  tags?: string[]
  avatar?: string
}

interface CrmEntityListProps {
  contacts: Contact[]
  onSelectContact: (contact: Contact) => void
  onAddContact?: () => void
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
  if (value >= 1000000) {
    return `$${(value / 1000000).toFixed(1)}M`
  }
  if (value >= 1000) {
    return `$${(value / 1000).toFixed(0)}k`
  }
  return `$${value.toLocaleString()}`
}

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))
  
  if (diffDays === 0) return "Today"
  if (diffDays === 1) return "Yesterday"
  if (diffDays < 7) return `${diffDays} days ago`
  
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

// ============================================================================
// Status Badge Component
// ============================================================================

const statusConfig = {
  customer: { color: "bg-emerald-100 text-emerald-700 border-emerald-200", icon: CheckCircle2, label: "Customer" },
  qualified: { color: "bg-blue-100 text-blue-700 border-blue-200", icon: Users, label: "Qualified" },
  lead: { color: "bg-slate-100 text-slate-700 border-slate-200", icon: Clock, label: "Lead" },
  churned: { color: "bg-red-100 text-red-700 border-red-200", icon: AlertCircle, label: "Churned" },
}

function StatusBadge({ status }: { status: Contact["status"] }) {
  const config = statusConfig[status]
  const Icon = config.icon
  
  return (
    <Badge variant="secondary" className={`gap-1 ${config.color} border`}>
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  )
}

// ============================================================================
// Table Row Component
// ============================================================================

function ContactRow({ contact, onClick }: { contact: Contact; onClick: () => void }) {
  return (
    <tr 
      className="border-b border-slate-100 hover:bg-slate-50/50 cursor-pointer transition-colors group"
      onClick={onClick}
    >
      {/* Name & Company */}
      <td className="py-3 px-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-medium flex-shrink-0">
            {getInitials(contact.name)}
          </div>
          <div className="min-w-0">
            <div className="font-medium text-slate-900 truncate">{contact.name}</div>
            {contact.company && (
              <div className="text-xs text-slate-500 flex items-center gap-1 truncate">
                <Building2 className="h-3 w-3 flex-shrink-0" />
                {contact.company}
              </div>
            )}
          </div>
        </div>
      </td>

      {/* Contact Info */}
      <td className="py-3 px-4">
        <div className="space-y-0.5">
          <div className="text-sm text-slate-600 flex items-center gap-1">
            <Mail className="h-3 w-3 text-slate-400" />
            {contact.email}
          </div>
          {contact.phone && (
            <div className="text-xs text-slate-500 flex items-center gap-1">
              <Phone className="h-3 w-3 text-slate-400" />
              {contact.phone}
            </div>
          )}
        </div>
      </td>

      {/* Status */}
      <td className="py-3 px-4">
        <StatusBadge status={contact.status} />
      </td>

      {/* Deal Value */}
      <td className="py-3 px-4">
        {contact.dealValue ? (
          <div className="flex items-center gap-1 text-sm font-medium text-slate-700">
            <DollarSign className="h-3 w-3 text-slate-400" />
            {formatCurrency(contact.dealValue)}
          </div>
        ) : (
          <span className="text-sm text-slate-400">—</span>
        )}
      </td>

      {/* Last Contact */}
      <td className="py-3 px-4">
        {contact.lastContact ? (
          <span className="text-sm text-slate-500">{formatDate(contact.lastContact)}</span>
        ) : (
          <span className="text-sm text-slate-400">—</span>
        )}
      </td>

      {/* Actions */}
      <td className="py-3 px-4 w-12">
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onClick(); }}>
              View Details
            </DropdownMenuItem>
            <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
              Send Email
            </DropdownMenuItem>
            <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
              Schedule Call
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
              Add Note
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={(e) => e.stopPropagation()}
              className="text-red-600 focus:text-red-600"
            >
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </td>
    </tr>
  )
}

// ============================================================================
// Main Component
// ============================================================================

export function CrmEntityList({ contacts, onSelectContact, onAddContact }: CrmEntityListProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [sortBy, setSortBy] = useState<string>("updated")

  // Filter and sort contacts
  const filteredContacts = useMemo(() => {
    let result = [...contacts]

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(query) ||
          c.email.toLowerCase().includes(query) ||
          c.company?.toLowerCase().includes(query)
      )
    }

    // Status filter
    if (statusFilter !== "all") {
      result = result.filter((c) => c.status === statusFilter)
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name)
        case "value":
          return (b.dealValue || 0) - (a.dealValue || 0)
        case "updated":
        default:
          return new Date(b.lastContact || 0).getTime() - new Date(a.lastContact || 0).getTime()
      }
    })

    return result
  }, [contacts, searchQuery, statusFilter, sortBy])

  // Calculate stats
  const stats = useMemo(() => {
    const totalContacts = contacts.length
    const customers = contacts.filter((c) => c.status === "customer").length
    const totalPipeline = contacts.reduce((sum, c) => sum + (c.dealValue || 0), 0)
    return { totalContacts, customers, totalPipeline }
  }, [contacts])

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-white">
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search contacts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 w-64 bg-slate-50 border-slate-200"
            />
          </div>

          {/* Status Filter */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-9 gap-2">
                <Filter className="h-3.5 w-3.5" />
                {statusFilter === "all" ? "All Status" : statusConfig[statusFilter as keyof typeof statusConfig]?.label}
                <ChevronDown className="h-3.5 w-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setStatusFilter("all")}>All</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("lead")}>Leads</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("qualified")}>Qualified</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("customer")}>Customers</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("churned")}>Churned</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Sort */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-9 gap-2">
                <ArrowUpDown className="h-3.5 w-3.5" />
                {sortBy === "name" ? "Name" : sortBy === "value" ? "Deal Value" : "Recent"}
                <ChevronDown className="h-3.5 w-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setSortBy("updated")}>Recent</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy("name")}>Name</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy("value")}>Deal Value</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center gap-4">
          {/* Stats */}
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-slate-400" />
              <span className="font-medium">{stats.totalContacts}</span>
              <span className="text-slate-500">contacts</span>
            </div>
            <div className="flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span className="font-medium text-emerald-600">{stats.customers}</span>
              <span className="text-slate-500">customers</span>
            </div>
            <div className="flex items-center gap-1">
              <DollarSign className="h-3.5 w-3.5 text-slate-400" />
              <span className="font-medium">{formatCurrency(stats.totalPipeline)}</span>
              <span className="text-slate-500">pipeline</span>
            </div>
          </div>

          {/* Add Button */}
          {onAddContact && (
            <Button 
              size="sm" 
              className="h-9 gap-2 bg-emerald-500 hover:bg-emerald-600 text-white"
              onClick={onAddContact}
            >
              <Plus className="h-3.5 w-3.5" />
              New Contact
            </Button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full">
          <thead className="bg-slate-50 sticky top-0">
            <tr className="border-b border-slate-200">
              <th className="py-3 px-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider w-[30%]">
                Name
              </th>
              <th className="py-3 px-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Contact
              </th>
              <th className="py-3 px-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Status
              </th>
              <th className="py-3 px-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Deal Value
              </th>
              <th className="py-3 px-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Last Contact
              </th>
              <th className="py-3 px-4 w-12"></th>
            </tr>
          </thead>
          <tbody>
            {filteredContacts.map((contact) => (
              <ContactRow
                key={contact.id}
                contact={contact}
                onClick={() => onSelectContact(contact)}
              />
            ))}
          </tbody>
        </table>

        {/* Empty State */}
        {filteredContacts.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Users className="h-12 w-12 text-slate-300 mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-1">
              {searchQuery || statusFilter !== "all" ? "No contacts found" : "No contacts yet"}
            </h3>
            <p className="text-sm text-slate-500 mb-4">
              {searchQuery || statusFilter !== "all"
                ? "Try adjusting your search or filter criteria"
                : "Add your first contact to get started"}
            </p>
            {onAddContact && !searchQuery && statusFilter === "all" && (
              <Button onClick={onAddContact} className="bg-emerald-500 hover:bg-emerald-600">
                <Plus className="h-4 w-4 mr-2" />
                Add Contact
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Pagination placeholder */}
      {filteredContacts.length > 0 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 bg-white">
          <span className="text-sm text-slate-500">
            Showing {filteredContacts.length} of {contacts.length} contacts
          </span>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" disabled>
              Previous
            </Button>
            <Button variant="outline" size="sm" disabled>
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
