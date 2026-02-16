"use client"

import { useState } from "react"
import {
  Search,
  ChevronRight,
  ChevronLeft,
  Paperclip,
  Star,
  StarOff,
  Reply,
  Archive,
  Trash2,
  MoreHorizontal,
  Receipt,
  Users,
  UserPlus,
  UsersRound,
  Inbox,
  Mail,
  ChevronDown,
  Sparkles,
  Settings,
  type LucideIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

// ============================================================================
// Types
// ============================================================================

export interface InboxCategory {
  id: string
  label: string
  icon: string
  color: string
}

export interface EmailAddress {
  name: string
  email: string
}

export interface InboxMessage {
  id: string
  from: EmailAddress
  to: EmailAddress[]
  timestamp: string
  body_html: string
}

export interface InboxThread {
  id: string
  category: string
  subject: string
  from: EmailAddress
  snippet: string
  timestamp: string
  unread: boolean
  messages: InboxMessage[]
}

interface InboxViewProps {
  categories: InboxCategory[]
  threads: InboxThread[]
}

// ============================================================================
// Helpers
// ============================================================================

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

function formatTimestamp(date: string | Date): string {
  const d = new Date(date)
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  
  if (days === 0) {
    return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
  } else if (days === 1) {
    return "Yesterday"
  } else if (days < 7) {
    return d.toLocaleDateString("en-US", { weekday: "short" })
  } else {
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
  }
}

// Color classes
const colorClasses: Record<string, { bg: string; text: string; light: string; dot: string }> = {
  emerald: { bg: "bg-emerald-500", text: "text-emerald-700", light: "bg-emerald-50", dot: "bg-emerald-500" },
  blue: { bg: "bg-blue-500", text: "text-blue-700", light: "bg-blue-50", dot: "bg-blue-500" },
  slate: { bg: "bg-slate-500", text: "text-slate-700", light: "bg-slate-50", dot: "bg-slate-400" },
  violet: { bg: "bg-violet-500", text: "text-violet-700", light: "bg-violet-50", dot: "bg-violet-500" },
  amber: { bg: "bg-amber-500", text: "text-amber-700", light: "bg-amber-50", dot: "bg-amber-500" },
}

// Category icon mapping
const categoryIcons: Record<string, LucideIcon> = {
  Receipt,
  Users,
  UserPlus,
  UsersRound,
  Mail,
  Inbox,
  Sparkles,
}

function getCategoryIcon(iconName: string): LucideIcon {
  return categoryIcons[iconName] || Mail
}

// Demo account
const DEMO_ACCOUNT = {
  id: "demo-account",
  email: "youremail@yourbusiness.com",
}

// ============================================================================
// Category List View
// ============================================================================

interface CategoryListViewProps {
  categories: InboxCategory[]
  threadCounts: Record<string, { total: number; unread: number }>
  onSelectCategory: (category: InboxCategory) => void
}

function CategoryListView({ categories, threadCounts, onSelectCategory }: CategoryListViewProps) {
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(new Set())

  // Calculate total messages
  const totalMessages = Object.values(threadCounts).reduce((sum, c) => sum + c.total, 0)
  const totalUnread = Object.values(threadCounts).reduce((sum, c) => sum + c.unread, 0)

  const toggleSection = (sectionId: string) => {
    setCollapsedSections(prev => {
      const next = new Set(prev)
      if (next.has(sectionId)) {
        next.delete(sectionId)
      } else {
        next.add(sectionId)
      }
      return next
    })
  }

  const renderSectionHeader = (title: string, sectionId: string, isFirst?: boolean) => {
    const isCollapsed = collapsedSections.has(sectionId)
    
    return (
      <button
        onClick={() => toggleSection(sectionId)}
        className={`w-full flex items-center justify-between px-4 py-1.5 hover:bg-slate-50 transition-colors text-left ${!isFirst ? 'mt-3' : ''}`}
      >
        <div className="flex items-center gap-1.5">
          <ChevronDown className={`h-3 w-3 text-slate-400 transition-transform ${isCollapsed ? '-rotate-90' : ''}`} />
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">{title}</span>
        </div>
      </button>
    )
  }

  const renderCategoryButton = (category: InboxCategory, showTotal?: boolean) => {
    const IconComponent = getCategoryIcon(category.icon)
    const colors = colorClasses[category.color] || colorClasses.slate
    const counts = threadCounts[category.id] || { total: 0, unread: 0 }
    const displayCount = showTotal ? counts.total : counts.unread

    return (
      <button
        key={category.id}
        onClick={() => onSelectCategory(category)}
        className="w-full flex items-center justify-between pl-4 pr-2 py-2.5 hover:bg-slate-50 transition-colors text-left group"
      >
        <div className="flex items-center gap-3">
          <div className={`w-7 h-7 rounded-lg ${colors.light} flex items-center justify-center`}>
            <IconComponent className={`h-3.5 w-3.5 ${colors.text}`} />
          </div>
          <p className="text-sm font-medium text-slate-700">{category.label}</p>
        </div>
        <div className="flex items-center">
          {displayCount > 0 && (
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors.light} ${colors.text} mr-1`}>
              {displayCount}
            </span>
          )}
          <ChevronRight className="h-4 w-4 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      </button>
    )
  }

  // Super Updates category (static)
  const superUpdatesCategory: InboxCategory = {
    id: "super_updates",
    label: "Super Updates",
    icon: "Sparkles",
    color: "violet",
  }

  // All Messages category (static)
  const allMessagesCategory: InboxCategory = {
    id: "all",
    label: "All Messages",
    icon: "Mail",
    color: "slate",
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto py-1">
        {/* Super Section */}
        {renderSectionHeader('Super', 'super', true)}
        {!collapsedSections.has('super') && (
          <div className="pb-1">
            <button
              onClick={() => onSelectCategory(superUpdatesCategory)}
              className="w-full flex items-center justify-between pl-4 pr-2 py-2.5 hover:bg-slate-50 transition-colors text-left group"
            >
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg bg-violet-50 flex items-center justify-center">
                  <Sparkles className="h-3.5 w-3.5 text-violet-600" />
                </div>
                <p className="text-sm font-medium text-slate-700">Super Updates</p>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          </div>
        )}

        {/* Actions Section */}
        {renderSectionHeader('Actions', 'actions')}
        {!collapsedSections.has('actions') && (
          <div className="pb-1">
            {categories.map(cat => renderCategoryButton(cat, true))}
          </div>
        )}

        {/* Messages Section */}
        {renderSectionHeader('Messages', 'messages')}
        {!collapsedSections.has('messages') && (
          <div className="pb-1">
            {/* All Messages */}
            <button
              onClick={() => onSelectCategory(allMessagesCategory)}
              className="w-full flex items-center justify-between pl-4 pr-2 py-2.5 hover:bg-slate-50 transition-colors text-left group"
            >
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center">
                  <Inbox className="h-3.5 w-3.5 text-slate-600" />
                </div>
                <p className="text-sm font-medium text-slate-700">All Messages</p>
              </div>
              <div className="flex items-center">
                {totalMessages > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 mr-1">
                    {totalMessages}
                  </span>
                )}
                <ChevronRight className="h-4 w-4 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </button>

            {/* Account */}
            <div className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-slate-50 transition-colors group">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                  <Mail className="h-3.5 w-3.5 text-slate-600" />
                </div>
                <p className="text-sm font-medium text-slate-700 truncate">{DEMO_ACCOUNT.email}</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  className="p-1 rounded hover:bg-slate-200 opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Account settings"
                >
                  <Settings className="h-3.5 w-3.5 text-slate-500" />
                </button>
              </div>
            </div>

            {/* Add Account */}
            <button
              className="w-full flex items-center gap-3 px-4 py-2 hover:bg-slate-50 transition-colors group"
            >
              <div className="w-7 h-7 rounded-lg bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center flex-shrink-0 group-hover:border-blue-400 group-hover:bg-blue-50 transition-colors">
                <UserPlus className="h-3.5 w-3.5 text-slate-400 group-hover:text-blue-500 transition-colors" />
              </div>
              <p className="text-sm text-slate-500 group-hover:text-blue-600 transition-colors">Add account</p>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

// ============================================================================
// Thread List Item
// ============================================================================

interface ThreadListItemProps {
  thread: InboxThread
  isSelected: boolean
  onClick: () => void
  onToggleStar?: () => void
}

function ThreadListItem({ thread, isSelected, onClick, onToggleStar }: ThreadListItemProps) {
  const [starred, setStarred] = useState(false)
  
  return (
    <div
      className={`px-3 py-3 border-b border-slate-100 cursor-pointer transition-colors group ${
        isSelected ? "bg-blue-50 border-l-2 border-l-blue-500" : thread.unread ? "hover:bg-blue-50/50" : "hover:bg-slate-50"
      }`}
      onClick={onClick}
    >
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div className="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 text-xs font-medium flex-shrink-0">
          {getInitials(thread.from.name)}
        </div>
        
        <div className="flex-1 min-w-0">
          {/* Header row */}
          <div className="flex items-center justify-between gap-2 mb-0.5">
            <div className="flex items-center gap-2 min-w-0">
              {thread.unread && (
                <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" title="Unread" />
              )}
              <span className={`font-medium text-sm truncate ${thread.unread ? "text-slate-900" : "text-slate-700"}`}>
                {thread.from.name}
              </span>
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              <button
                className={`p-0.5 rounded transition-colors ${
                  starred ? "text-amber-500" : "text-slate-300 opacity-0 group-hover:opacity-100"
                }`}
                onClick={(e) => {
                  e.stopPropagation()
                  setStarred(!starred)
                  onToggleStar?.()
                }}
              >
                {starred ? <Star className="h-3.5 w-3.5 fill-current" /> : <StarOff className="h-3.5 w-3.5" />}
              </button>
              <span className="text-xs text-slate-400">{formatTimestamp(thread.timestamp)}</span>
            </div>
          </div>
          
          {/* Subject */}
          <p className="text-sm text-slate-700 truncate">{thread.subject}</p>
          
          {/* Preview */}
          <p className="text-xs text-slate-500 truncate mt-0.5">{thread.snippet}</p>
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// Message Thread View
// ============================================================================

interface MessageThreadProps {
  thread: InboxThread
  onBack: () => void
}

function MessageThread({ thread, onBack }: MessageThreadProps) {
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-slate-200/80 bg-white flex items-center gap-2">
        <button
          onClick={onBack}
          className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors text-slate-500 md:hidden"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm text-slate-900 truncate">{thread.subject}</p>
          <p className="text-xs text-slate-500">{thread.messages.length} message{thread.messages.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            title="Archive"
          >
            <Archive className="w-4 h-4 text-slate-500" />
          </button>
          <button
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            title="Delete"
          >
            <Trash2 className="w-4 h-4 text-slate-500" />
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                <MoreHorizontal className="w-4 h-4 text-slate-500" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Mark as unread</DropdownMenuItem>
              <DropdownMenuItem>Add to CRM</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-red-600">Mark as spam</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
        {thread.messages.map((msg) => (
          <div key={msg.id} className="flex justify-start">
            <div className="max-w-[90%]">
              <div className="flex items-center gap-2 mb-2.5">
                <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-medium text-slate-600">
                  {getInitials(msg.from.name)}
                </div>
                <span className="text-xs font-medium text-slate-700">{msg.from.name}</span>
                <span className="text-xs text-slate-400">{formatTimestamp(msg.timestamp)}</span>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div 
                  className="p-6 prose prose-sm max-w-none text-slate-700 [&_table]:w-full [&_td]:align-top [&_ul]:my-2 [&_li]:my-1 [&_p]:my-3 first:[&_p]:mt-0 last:[&_p]:mb-0"
                  dangerouslySetInnerHTML={{ __html: msg.body_html }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Actions Footer */}
      <div className="px-4 py-3 border-t border-slate-200 bg-white flex-shrink-0">
        <div className="flex items-center gap-2 flex-wrap">
          <button className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition-colors">
            <Reply className="h-3.5 w-3.5" />
            Reply
          </button>
          <button className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors">
            <UserPlus className="h-3.5 w-3.5" />
            Add to CRM
          </button>
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// Main Inbox View
// ============================================================================

export function InboxView({ categories, threads }: InboxViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<InboxCategory | null>(null)
  const [selectedThread, setSelectedThread] = useState<InboxThread | null>(null)
  const [searchQuery, setSearchQuery] = useState("")

  // Calculate thread counts per category
  const threadCounts = categories.reduce((acc, cat) => {
    const catThreads = threads.filter(t => t.category === cat.id)
    acc[cat.id] = {
      total: catThreads.length,
      unread: catThreads.filter(t => t.unread).length,
    }
    return acc
  }, {} as Record<string, { total: number; unread: number }>)

  // Filter threads by selected category
  const filteredThreads = selectedCategory
    ? selectedCategory.id === 'all' 
      ? threads 
      : selectedCategory.id === 'super_updates'
        ? [] // Super Updates is a placeholder for now
        : threads.filter(t => t.category === selectedCategory.id)
    : []

  // Apply search filter
  const searchedThreads = filteredThreads.filter(t => {
    if (!searchQuery) return true
    const q = searchQuery.toLowerCase()
    return (
      t.subject.toLowerCase().includes(q) ||
      t.from.name.toLowerCase().includes(q) ||
      t.snippet.toLowerCase().includes(q)
    )
  })

  const currentCategoryColors = selectedCategory 
    ? (colorClasses[selectedCategory.color] || colorClasses.slate)
    : colorClasses.slate

  return (
    <div className="flex h-full bg-white">
      {/* Left Panel */}
      <div className="w-80 flex-shrink-0 border-r border-slate-200 flex flex-col">
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-slate-200/80 flex items-center gap-2">
          {selectedCategory ? (
            <>
              <button
                onClick={() => {
                  setSelectedCategory(null)
                  setSelectedThread(null)
                }}
                className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors text-slate-500"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {(() => {
                const CategoryIcon = getCategoryIcon(selectedCategory.icon)
                return (
                  <div className={`w-8 h-8 rounded-lg ${currentCategoryColors.light} flex items-center justify-center flex-shrink-0`}>
                    <CategoryIcon className={`w-4 h-4 ${currentCategoryColors.text}`} />
                  </div>
                )
              })()}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-slate-900 truncate">{selectedCategory.label}</p>
                <p className="text-xs text-slate-500">{searchedThreads.length} emails</p>
              </div>
            </>
          ) : (
            <>
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
                <Inbox className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-slate-900">Inbox</p>
                <p className="text-xs text-slate-500">{threads.length} total emails</p>
              </div>
            </>
          )}
        </div>

        {selectedCategory ? (
          <>
            {/* Search */}
            <div className="p-3 border-b border-slate-200">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Search emails..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 h-8 text-sm"
                />
              </div>
            </div>
            
            {/* Thread List */}
            <div className="flex-1 overflow-y-auto">
              {searchedThreads.length > 0 ? (
                searchedThreads.map(thread => (
                  <ThreadListItem
                    key={thread.id}
                    thread={thread}
                    isSelected={selectedThread?.id === thread.id}
                    onClick={() => setSelectedThread(thread)}
                  />
                ))
              ) : (
                <div className="flex flex-col items-center justify-center h-full px-6 py-16 text-center">
                  <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
                    <Search className="h-8 w-8 text-slate-400" />
                  </div>
                  <p className="font-medium text-slate-700 mb-1">No emails found</p>
                  <p className="text-sm text-slate-500">Try adjusting your search</p>
                </div>
              )}
            </div>
          </>
        ) : (
          <CategoryListView
            categories={categories}
            threadCounts={threadCounts}
            onSelectCategory={setSelectedCategory}
          />
        )}
      </div>
      
      {/* Message Panel */}
      <div className="flex-1 flex flex-col min-w-0">
        {selectedThread ? (
          <MessageThread 
            thread={selectedThread} 
            onBack={() => setSelectedThread(null)}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gradient-to-b from-slate-50 to-white">
            <div className="text-center px-8 max-w-lg">
              {selectedCategory ? (
                <>
                  <div className="mb-8">
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 mb-5">
                      <Mail className="h-7 w-7 text-slate-500" />
                    </div>
                    <h2 className="text-xl font-semibold text-slate-900 mb-2">Select an email</h2>
                    <p className="text-slate-500 text-sm leading-relaxed">
                      Choose an email from the list to view its contents.
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="mb-8">
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/25 mb-5">
                      <Inbox className="h-7 w-7 text-white" />
                    </div>
                    <h2 className="text-xl font-semibold text-slate-900 mb-2">Your smart inbox</h2>
                    <p className="text-slate-500 text-sm leading-relaxed">
                      Emails are automatically organized into categories. Select one from the sidebar to begin.
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 text-left">
                    <div className="group p-4 rounded-xl bg-white border border-slate-200/80 hover:border-slate-300 hover:shadow-sm transition-all">
                      <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center mb-3 group-hover:bg-amber-100 transition-colors">
                        <Receipt className="w-4 h-4 text-amber-600" />
                      </div>
                      <p className="text-sm font-medium text-slate-800 mb-1">Invoices tracked</p>
                      <p className="text-xs text-slate-500 leading-relaxed">See what you're spending on other tools</p>
                    </div>
                    
                    <div className="group p-4 rounded-xl bg-white border border-slate-200/80 hover:border-slate-300 hover:shadow-sm transition-all">
                      <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center mb-3 group-hover:bg-emerald-100 transition-colors">
                        <Users className="w-4 h-4 text-emerald-600" />
                      </div>
                      <p className="text-sm font-medium text-slate-800 mb-1">CRM connected</p>
                      <p className="text-xs text-slate-500 leading-relaxed">Emails from contacts highlighted</p>
                    </div>
                    
                    <div className="group p-4 rounded-xl bg-white border border-slate-200/80 hover:border-slate-300 hover:shadow-sm transition-all">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center mb-3 group-hover:bg-blue-100 transition-colors">
                        <UserPlus className="w-4 h-4 text-blue-600" />
                      </div>
                      <p className="text-sm font-medium text-slate-800 mb-1">Smart suggestions</p>
                      <p className="text-xs text-slate-500 leading-relaxed">New contacts and opportunities</p>
                    </div>
                    
                    <div className="group p-4 rounded-xl bg-white border border-slate-200/80 hover:border-slate-300 hover:shadow-sm transition-all">
                      <div className="w-8 h-8 rounded-lg bg-violet-50 flex items-center justify-center mb-3 group-hover:bg-violet-100 transition-colors">
                        <UsersRound className="w-4 h-4 text-violet-600" />
                      </div>
                      <p className="text-sm font-medium text-slate-800 mb-1">Team updates</p>
                      <p className="text-xs text-slate-500 leading-relaxed">Internal communication organized</p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
