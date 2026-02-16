"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ChevronDown,
  ChevronRight,
  Megaphone,
  Globe,
  FileText,
  Search,
  BarChart3,
  MessageSquare,
  Users,
  Layers,
  Briefcase,
  GitBranch,
  Mail,
  Receipt,
  Sparkles,
  Building2,
  UsersRound,
  FolderKanban,
  FolderOpen,
  Rss,
  Settings,
  PanelLeft,
  X,
  StickyNote,
  Bot,
  BookOpen,
  Wrench,
  Database,
  ArrowDownLeft,
  ArrowUpRight,
  Landmark,
  HandCoins,
  ThumbsUp,
  HelpCircle,
  ShoppingBag,
  CreditCard,
  Truck,
  UserPlus,
  Star,
  Palmtree,
  Wallet,
  Heart,
  ClipboardList,
  Bug,
  Send,
  Radio,
  Plug,
  Activity,
  Upload,
  Workflow,
} from "lucide-react"

export interface NavSubItem {
  label: string
  icon: React.ReactNode
  href?: string
}

export interface NavItem {
  label: string
  icon: React.ReactNode
  href?: string
  subItems?: NavSubItem[]
  demoActive?: boolean // Whether this item is active in demo
}

export interface NavSection {
  label: string
  icon: React.ReactNode
  color: string
  items: NavItem[]
  comingSoon?: boolean
  hasDivider?: boolean
}

export interface BottomNavItem {
  label: string
  iconName: string
  href: string
  color: string
}

export const bottomNavItems: BottomNavItem[] = [
  { label: "Members", iconName: "Users", href: "/settings/members", color: "text-slate-400" },
  { label: "Settings", iconName: "Settings", href: "/settings", color: "text-slate-400" },
]

// Demo-specific navigation - matches super-web structure
export const navSections: NavSection[] = [
  {
    label: "Team",
    icon: <UsersRound className="w-4 h-4" />,
    color: "text-blue-400",
    items: [
      { label: "Inbox", icon: <Mail className="w-4 h-4" />, href: "/inbox", demoActive: true },
      { label: "Team Chat", icon: <MessageSquare className="w-4 h-4" />, href: "/chat", demoActive: true },
      { label: "Projects", icon: <FolderKanban className="w-4 h-4" />, href: "/projects", demoActive: true },
      { label: "Notes", icon: <StickyNote className="w-4 h-4" />, href: "/notes", demoActive: true },
      { label: "Files", icon: <FolderOpen className="w-4 h-4" />, href: "/files", demoActive: false },
    ],
  },
  {
    label: "Sales",
    icon: <Briefcase className="w-4 h-4" />,
    color: "text-emerald-400",
    items: [
      { label: "CRM", icon: <Users className="w-4 h-4" />, href: "/crm", demoActive: true },
      { label: "Pipeline", icon: <GitBranch className="w-4 h-4" />, href: "/pipeline", demoActive: true },
      { label: "Segments", icon: <Layers className="w-4 h-4" />, href: "/segments", demoActive: false },
    ],
  },
  {
    label: "Digital Presence",
    icon: <Globe className="w-4 h-4" />,
    color: "text-violet-400",
    items: [
      { label: "Blogs", icon: <Rss className="w-4 h-4" />, href: "/blogs", demoActive: true },
      { label: "Forms", icon: <ClipboardList className="w-4 h-4" />, href: "/forms", demoActive: false },
      { label: "Waiting List", icon: <UserPlus className="w-4 h-4" />, href: "/waiting-list", demoActive: false },
      { label: "Analytics", icon: <BarChart3 className="w-4 h-4" />, href: "/analytics", demoActive: false },
      { label: "Error Tracking", icon: <Bug className="w-4 h-4" />, href: "/error-tracking", demoActive: false },
    ],
  },
  {
    label: "Marketing",
    icon: <Megaphone className="w-4 h-4" />,
    color: "text-rose-400",
    items: [
      { label: "Brands", icon: <Sparkles className="w-4 h-4" />, href: "/brand", demoActive: false },
      { label: "Content", icon: <FileText className="w-4 h-4" />, href: "/content", demoActive: false },
      { label: "Posts", icon: <Send className="w-4 h-4" />, href: "/post", demoActive: false },
      { label: "Channels", icon: <Radio className="w-4 h-4" />, href: "/channels", demoActive: false },
    ],
  },
  {
    label: "AI",
    icon: <Sparkles className="w-4 h-4 text-white" />,
    color: "text-purple-400",
    items: [
      { label: "Assistant", icon: <MessageSquare className="w-4 h-4" />, href: "/ai/assistant", demoActive: false },
      { label: "Agents", icon: <Bot className="w-4 h-4" />, href: "/ai/agents", demoActive: false },
      { label: "Knowledge Base", icon: <BookOpen className="w-4 h-4" />, href: "/ai/knowledge", demoActive: false },
    ],
  },
  {
    label: "Finance",
    icon: <Receipt className="w-4 h-4" />,
    color: "text-teal-400",
    items: [
      { label: "Money In", icon: <ArrowDownLeft className="w-4 h-4" />, href: "/finance/money-in", demoActive: false },
      { label: "Money Out", icon: <ArrowUpRight className="w-4 h-4" />, href: "/finance/money-out", demoActive: false },
      { label: "Commitments", icon: <HandCoins className="w-4 h-4" />, href: "/finance/commitments", demoActive: false },
      { label: "Accounts", icon: <Landmark className="w-4 h-4" />, href: "/finance/accounts", demoActive: false },
    ],
  },
  {
    label: "Customer Experience",
    icon: <ThumbsUp className="w-4 h-4" />,
    color: "text-amber-400",
    comingSoon: true,
    items: [
      { label: "Support", icon: <HelpCircle className="w-4 h-4" />, href: "/support", demoActive: false },
      { label: "InApp Messaging", icon: <MessageSquare className="w-4 h-4" />, href: "/system/inapp-messaging", demoActive: false },
      { label: "Feedback & Polls", icon: <ThumbsUp className="w-4 h-4" />, href: "/system/feedback-polls", demoActive: false },
    ],
  },
  {
    label: "Ecommerce",
    icon: <ShoppingBag className="w-4 h-4" />,
    color: "text-sky-400",
    comingSoon: true,
    items: [
      { label: "Store", icon: <ShoppingBag className="w-4 h-4" />, href: "/system/store", demoActive: false },
      { label: "Payments", icon: <CreditCard className="w-4 h-4" />, href: "/system/payments", demoActive: false },
      { label: "Shipments", icon: <Truck className="w-4 h-4" />, href: "/system/shipments", demoActive: false },
    ],
  },
  {
    label: "HR",
    icon: <Users className="w-4 h-4" />,
    color: "text-pink-400",
    comingSoon: true,
    items: [
      { label: "Hire", icon: <UserPlus className="w-4 h-4" />, href: "/system/hire", demoActive: false },
      { label: "Feedback & Reviews", icon: <Star className="w-4 h-4" />, href: "/system/feedback-reviews", demoActive: false },
      { label: "Vacations", icon: <Palmtree className="w-4 h-4" />, href: "/system/vacations", demoActive: false },
      { label: "Payroll", icon: <Wallet className="w-4 h-4" />, href: "/system/payroll", demoActive: false },
      { label: "Benefits", icon: <Heart className="w-4 h-4" />, href: "/system/benefits", demoActive: false },
    ],
  },
  {
    label: "System Tools",
    icon: <Wrench className="w-4 h-4" />,
    color: "text-slate-400",
    hasDivider: true,
    items: [
      { label: "Integrations", icon: <Plug className="w-4 h-4" />, href: "/integrations", demoActive: false },
      { label: "Events", icon: <Activity className="w-4 h-4" />, href: "/events", demoActive: false },
      { label: "Entity Inspector", icon: <Database className="w-4 h-4" />, href: "/entity-inspector", demoActive: false },
      { label: "Importer", icon: <Upload className="w-4 h-4" />, href: "/importer", demoActive: false },
      { label: "Processes", icon: <Workflow className="w-4 h-4" />, href: "/processes", demoActive: false },
    ],
  },
]

// Utility to find active section and item based on pathname
export function findActiveNavInfo(pathname: string): { 
  section: NavSection | null
  item: NavItem | null
  bottomItem: BottomNavItem | null 
} {
  // Check bottom nav items first
  for (const bottomItem of bottomNavItems) {
    if (pathname === bottomItem.href || pathname.startsWith(bottomItem.href + "/")) {
      return { section: null, item: null, bottomItem }
    }
  }

  // Check sections
  for (const section of navSections) {
    for (const item of section.items) {
      if (item.href && (pathname === item.href || pathname.startsWith(item.href + "/"))) {
        return { section, item, bottomItem: null }
      }
    }
  }

  return { section: null, item: null, bottomItem: null }
}

interface NavSidebarProps {
  collapsed: boolean
  onToggleCollapse?: () => void
}

export function NavSidebar({ collapsed, onToggleCollapse }: NavSidebarProps) {
  const pathname = usePathname()
  const { section: activeSection, item: activeNavItem, bottomItem: activeBottomItem } = findActiveNavInfo(pathname)
  
  const [expandedSections, setExpandedSections] = useState<string[]>(() => {
    return activeSection ? [activeSection.label] : ["Team"]
  })
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    if (activeSection && !expandedSections.includes(activeSection.label)) {
      setExpandedSections(prev => [...prev, activeSection.label])
    }
  }, [pathname, activeSection])

  const toggleSection = (label: string) => {
    setExpandedSections((prev) =>
      prev.includes(label)
        ? prev.filter((s) => s !== label)
        : [...prev, label]
    )
  }

  // Filter sections based on search
  const filterSections = (sections: NavSection[], query: string) => {
    if (!query.trim()) return sections
    
    const lowerQuery = query.toLowerCase()
    
    return sections
      .map((section) => {
        const sectionMatches = section.label.toLowerCase().includes(lowerQuery)
        const matchingItems = section.items.filter((item) =>
          item.label.toLowerCase().includes(lowerQuery)
        )
        
        if (sectionMatches || matchingItems.length > 0) {
          return {
            ...section,
            items: sectionMatches ? section.items : matchingItems,
          }
        }
        return null
      })
      .filter((section): section is NavSection => section !== null)
  }

  const filteredSections = filterSections(navSections, searchQuery)
  const effectiveExpandedSections = searchQuery.trim()
    ? filteredSections.map((s) => s.label)
    : expandedSections

  if (collapsed) {
    const isCompany = pathname === "/" || pathname === "/company" || pathname.startsWith("/company/")
    
    return (
      <aside className="w-16 bg-slate-900 flex flex-col">
        <div className="p-2 flex justify-center">
          <button
            onClick={onToggleCollapse}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors text-slate-400"
            title="Expand sidebar"
          >
            <PanelLeft className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-2">
          <div className="mb-2">
            <Link
              href="/company"
              className={`w-full flex items-center justify-center p-2 rounded-lg transition-colors ${
                isCompany
                  ? "bg-white/10 text-white"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
              title="Company"
            >
              <Building2 className="w-5 h-5" />
            </Link>
          </div>

          <div className="h-px bg-white/10 mx-1 mb-2" />

          <div className="space-y-1">
            {navSections.map((section) => {
              const isSectionActive = activeSection?.label === section.label
              return (
                <div key={section.label}>
                  {section.hasDivider && (
                    <div className="h-px bg-white/10 mx-1 my-2" />
                  )}
                  <button
                    onClick={onToggleCollapse}
                    className={`w-full flex items-center justify-center p-2 rounded-lg transition-colors ${
                      isSectionActive
                        ? "bg-white/10 text-white"
                        : "text-slate-400 hover:bg-white/5"
                    } ${section.comingSoon ? "opacity-80" : ""}`}
                    title={section.label + (section.comingSoon ? " (Coming Soon)" : "")}
                  >
                    <div className={`w-8 h-8 flex items-center justify-center ${section.color}`}>
                      {section.icon}
                    </div>
                  </button>
                </div>
              )
            })}
          </div>
        </nav>

        <div className="p-2 border-t border-white/10 space-y-1">
          {/* Members */}
          <Link
            href="/settings/members"
            className={`w-full flex items-center justify-center p-2 rounded-lg transition-colors ${
              pathname === "/settings/members"
                ? "bg-white/10 text-white"
                : "text-slate-400 hover:bg-white/5"
            }`}
            title="Members"
          >
            <div className="w-8 h-8 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </Link>

          {/* Settings */}
          <Link
            href="/settings"
            className={`w-full flex items-center justify-center p-2 rounded-lg transition-colors ${
              pathname.startsWith("/settings") && pathname !== "/settings/members"
                ? "bg-white/10 text-white"
                : "text-slate-400 hover:bg-white/5"
            }`}
            title="Settings"
          >
            <div className="w-8 h-8 flex items-center justify-center">
              <Settings className="w-4 h-4" />
            </div>
          </Link>
        </div>
      </aside>
    )
  }

  return (
    <aside className="w-64 bg-slate-900 flex flex-col">
      {/* Search Input */}
      <div className="px-3 pt-3 pb-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search menu..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-9 pl-9 pr-8 bg-white/5 border border-white/10 rounded-full text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-white/20 focus:bg-white/10 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 hover:bg-white/10 rounded-full transition-colors"
            >
              <X className="w-3.5 h-3.5 text-slate-400" />
            </button>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-2 px-3">
        {/* Company */}
        {!searchQuery && (
          <div className="mb-2">
            <Link
              href="/company"
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition-colors ${
                pathname === "/" || pathname === "/company" || pathname.startsWith("/company/")
                  ? "bg-white/10 text-white"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              <div className="w-6 h-6 rounded-md flex items-center justify-center bg-slate-700">
                <Building2 className="w-4 h-4 text-slate-300" />
              </div>
              <span className="text-sm font-medium">Company</span>
            </Link>
          </div>
        )}

        {!searchQuery && <div className="h-px bg-white/10 mx-2 mb-2" />}

        {/* Empty state for search */}
        {searchQuery && filteredSections.length === 0 && (
          <div className="px-3 py-8 text-center">
            <Search className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <p className="text-sm text-slate-500">No results found</p>
          </div>
        )}

        {/* Sections */}
        <div className="space-y-0.5">
          {filteredSections.map((section) => {
            const isExpanded = effectiveExpandedSections.includes(section.label)
            const isSectionActive = activeSection?.label === section.label
            return (
              <div key={section.label} className={section.comingSoon ? "opacity-80" : ""}>
                {section.hasDivider && !searchQuery && (
                  <div className="h-px bg-white/10 mx-2 my-2" />
                )}
                <button
                  onClick={() => toggleSection(section.label)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-white/5 hover:text-white transition-colors group ${
                    isSectionActive ? "text-white" : "text-slate-300"
                  }`}
                >
                  <div className={`w-6 h-6 flex items-center justify-center ${section.color}`}>
                    {section.icon}
                  </div>
                  <span className="flex-1 text-left text-sm font-medium">
                    {section.label}
                  </span>
                  {isExpanded ? (
                    <ChevronDown className={`w-4 h-4 ${isSectionActive ? "text-slate-400" : "text-slate-500"}`} />
                  ) : (
                    <ChevronRight className={`w-4 h-4 ${isSectionActive ? "text-slate-400" : "text-slate-500"}`} />
                  )}
                </button>

                {isExpanded && (
                  <div className="ml-4 mt-0.5 space-y-0.5 border-l border-white/10 pl-3">
                    {section.items.map((item) => {
                      const isActive = item.href ? (pathname === item.href || pathname.startsWith(item.href + "/")) : false
                      const isDemoActive = item.demoActive !== false
                      
                      return (
                        <Link
                          key={item.label}
                          href={item.href || "#"}
                          className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                            isActive
                              ? "bg-white/10 text-white font-medium"
                              : isDemoActive
                                ? "text-slate-400 hover:bg-white/5 hover:text-white"
                                : "text-slate-600 hover:bg-white/5 hover:text-slate-400"
                          }`}
                        >
                          {item.icon}
                          <span className="flex-1 text-left">{item.label}</span>
                          {!isDemoActive && (
                            <span className="text-xs text-slate-600 bg-slate-800 px-1.5 py-0.5 rounded">
                              Soon
                            </span>
                          )}
                        </Link>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </nav>

      {/* Bottom Section */}
      <div className="p-3 border-t border-white/10 space-y-1">
        {/* Members */}
        <Link
          href="/settings/members"
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-white/5 hover:text-white transition-colors ${
            pathname === "/settings/members"
              ? "bg-white/10 text-white"
              : "text-slate-300"
          }`}
        >
          <div className="w-6 h-6 flex items-center justify-center text-slate-400">
            <Users className="w-4 h-4" />
          </div>
          <span className="text-sm font-medium">Members</span>
        </Link>

        {/* Settings */}
        <Link
          href="/settings"
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-white/5 hover:text-white transition-colors ${
            pathname.startsWith("/settings") && pathname !== "/settings/members"
              ? "bg-white/10 text-white"
              : "text-slate-300"
          }`}
        >
          <div className="w-6 h-6 flex items-center justify-center text-slate-400">
            <Settings className="w-4 h-4" />
          </div>
          <span className="text-sm font-medium">Settings</span>
        </Link>
      </div>
    </aside>
  )
}
