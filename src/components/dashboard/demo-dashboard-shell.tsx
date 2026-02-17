"use client"

import { ReactNode, useState, useCallback, useEffect } from "react"
import { usePathname } from "next/navigation"
import { DemoProvider, useDemo, usePreferences } from "@/lib/demo-context"
import { DemoSyncProvider, useDemoSync } from "@/lib/demo-sync"
import { NavSidebar, findActiveNavInfo } from "./nav-sidebar"
import { TopBar, CurrentPageInfo } from "./top-bar"
import { ToastProvider } from "@/components/ui/toast"
import { 
  LayoutDashboard, 
  Plug, 
  Activity, 
  Settings,
  UsersRound,
  Megaphone,
  Layers,
  ThumbsUp,
  Briefcase,
  ShoppingBag,
  Receipt,
  Users,
  Globe,
  MessageCircle,
} from "lucide-react"
import Link from "next/link"

// Chat conversation type
interface ChatConversation {
  id: string
  name: string
  data: {
    lastMessage: string
    participants: string[]
    messageCount: number
  }
  updated_at: string
}

interface DemoDashboardShellProps {
  children: ReactNode
}

// Helper to get section icon by label
function getSectionIcon(label: string): { icon: React.ReactNode; color: string } {
  switch (label) {
    case "Team": return { icon: <UsersRound className="w-4 h-4" />, color: "text-blue-400" }
    case "Marketing": return { icon: <Megaphone className="w-4 h-4" />, color: "text-rose-400" }
    case "Digital Presence": return { icon: <Globe className="w-4 h-4" />, color: "text-violet-400" }
    case "UX": return { icon: <ThumbsUp className="w-4 h-4" />, color: "text-amber-400" }
    case "Sales": return { icon: <Briefcase className="w-4 h-4" />, color: "text-emerald-400" }
    case "Ecommerce": return { icon: <ShoppingBag className="w-4 h-4" />, color: "text-sky-400" }
    case "Finance": return { icon: <Receipt className="w-4 h-4" />, color: "text-teal-400" }
    case "HR": return { icon: <Users className="w-4 h-4" />, color: "text-pink-400" }
    case "Integrations": return { icon: <Plug className="w-4 h-4" />, color: "text-blue-400" }
    case "Events": return { icon: <Activity className="w-4 h-4" />, color: "text-blue-400" }
    case "Settings": return { icon: <Settings className="w-4 h-4" />, color: "text-blue-400" }
    default: return { icon: <Layers className="w-4 h-4" />, color: "text-slate-400" }
  }
}

export function DemoDashboardShell({ children }: DemoDashboardShellProps) {
  const handleReset = useCallback(() => {
    // This will be called when demo is reset
    window.location.reload()
  }, [])

  return (
    <DemoProvider onReset={handleReset}>
      <DemoSyncProvider>
        <ToastProvider>
          <DemoDashboardShellInner>
            {children}
          </DemoDashboardShellInner>
        </ToastProvider>
      </DemoSyncProvider>
    </DemoProvider>
  )
}

type ChatViewMode = "chats" | "assistant"

function DemoDashboardShellInner({ children }: { children: ReactNode }) {
  const { preferences, setPreference, resetDemo } = useDemo()
  const { isReady, isLoading, resetToDefaults, getSystemData } = useDemoSync()
  const pathname = usePathname()
  const [chatViewMode, setChatViewMode] = useState<ChatViewMode>("assistant")
  const [chats, setChats] = useState<ChatConversation[]>([])

  // Load chat conversations
  useEffect(() => {
    async function loadChats() {
      if (!isReady) return
      const chatData = await getSystemData("chat")
      if (chatData?.entities) {
        setChats(chatData.entities as unknown as ChatConversation[])
      }
    }
    loadChats()
  }, [isReady, getSystemData])

  // Handle reset demo
  const handleResetDemo = useCallback(async () => {
    await resetToDefaults()
    resetDemo()
  }, [resetToDefaults, resetDemo])

  // Handle chat view mode change
  const handleChatViewModeChange = useCallback((mode: ChatViewMode) => {
    setChatViewMode(mode)
  }, [])

  // Compute current page info for topbar
  const getCurrentPage = (): CurrentPageInfo | undefined => {
    if (pathname === "/" || pathname === "/notes") {
      return {
        sectionLabel: "Team",
        sectionIcon: <UsersRound className="w-4 h-4" />,
        sectionColor: "text-blue-400",
        itemLabel: "Notes",
      }
    }

    const { section, item, bottomItem } = findActiveNavInfo(pathname)

    if (bottomItem) {
      const { icon, color } = getSectionIcon(bottomItem.label)
      return {
        sectionLabel: bottomItem.label,
        sectionIcon: icon,
        sectionColor: color,
      }
    }

    if (section && item) {
      const { icon, color } = getSectionIcon(section.label)
      return {
        sectionLabel: section.label,
        sectionIcon: icon,
        sectionColor: color,
        itemLabel: item.label,
      }
    }

    return undefined
  }

  const currentPage = getCurrentPage()

  // Toggle handlers
  const handleToggleNavCollapse = useCallback(() => {
    setPreference("sidebarCollapsed", !preferences.sidebarCollapsed)
  }, [preferences.sidebarCollapsed, setPreference])

  const handleToggleChatCollapse = useCallback(() => {
    setPreference("chatCollapsed", !preferences.chatCollapsed)
  }, [preferences.chatCollapsed, setPreference])

  // Show loading state
  if (!isReady) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Loading demo...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-50">
      {/* Demo Mode Banner */}
      <div className="flex-shrink-0 demo-mode-banner text-white px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium">
            Demo Mode - Explore Super freely, your changes are saved locally
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleResetDemo}
            disabled={isLoading}
            className="px-3 py-1 text-xs font-medium bg-white/20 hover:bg-white/30 rounded-md transition-colors disabled:opacity-50"
          >
            {isLoading ? "Resetting..." : "Reset Demo"}
          </button>
          <a
            href="/signup"
            className="px-4 py-1.5 text-xs font-semibold bg-white text-purple-600 rounded-md hover:bg-purple-50 transition-colors"
          >
            Sign Up Free
          </a>
        </div>
      </div>

      <TopBar 
        navCollapsed={preferences.sidebarCollapsed} 
        chatCollapsed={preferences.chatCollapsed}
        chatViewMode={chatViewMode}
        chatUnreadCount={3}
        currentPage={currentPage}
        onToggleNavCollapse={handleToggleNavCollapse}
        onToggleChatCollapse={handleToggleChatCollapse}
        onChatViewModeChange={handleChatViewModeChange}
      />
      
      <div className="flex flex-1 overflow-hidden">
        <NavSidebar 
          collapsed={preferences.sidebarCollapsed} 
          onToggleCollapse={handleToggleNavCollapse}
        />
        <main className="flex-1 bg-slate-50/50 overflow-hidden flex flex-col">
          {children}
        </main>
        {/* Chat sidebar placeholder - can be expanded later */}
        {!preferences.chatCollapsed && (
          <aside className="w-80 bg-white border-l border-slate-200 flex flex-col">
            {chatViewMode === "assistant" ? (
              <>
                <div className="p-4 border-b border-slate-200">
                  <h3 className="font-semibold text-slate-900">AI Assistant</h3>
                  <p className="text-sm text-slate-500">Ask me anything about Super</p>
                </div>
                <div className="flex-1 p-4 text-center text-slate-400 text-sm">
                  <p>Chat with our AI sales assistant</p>
                  <p className="mt-2 text-xs">Coming soon in this demo</p>
                </div>
              </>
            ) : (
              <>
                <div className="p-4 border-b border-slate-200">
                  <h3 className="font-semibold text-slate-900">Team Chats</h3>
                  <p className="text-sm text-slate-500">{chats.length} conversations</p>
                </div>
                <div className="flex-1 overflow-y-auto">
                  {chats.length > 0 ? (
                    <div className="divide-y divide-slate-100">
                      {chats.map((chat) => (
                        <Link
                          key={chat.id}
                          href="/chat"
                          className="flex items-start gap-3 p-4 hover:bg-slate-50 transition-colors"
                        >
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center flex-shrink-0">
                            <MessageCircle className="w-5 h-5 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-medium text-slate-900 text-sm truncate">
                                {chat.name}
                              </span>
                              <span className="text-xs text-slate-400 flex-shrink-0">
                                {chat.data.messageCount} msgs
                              </span>
                            </div>
                            <p className="text-sm text-slate-500 truncate mt-0.5">
                              {chat.data.lastMessage}
                            </p>
                            <p className="text-xs text-slate-400 mt-1">
                              {chat.data.participants.join(", ")}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 text-center text-slate-400 text-sm">
                      <p>No conversations yet</p>
                    </div>
                  )}
                </div>
              </>
            )}
          </aside>
        )}
      </div>
    </div>
  )
}
