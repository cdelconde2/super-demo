"use client";

import { useDemo } from "@/lib/demo-context";
import { useDemoSync } from "@/lib/demo-sync";
import { SuperLogoMark } from "./super-logo";
import { 
  ChevronDown, 
  Building2, 
  LogOut, 
  Settings, 
  User,
  Check,
  PanelRight,
  PanelRightClose,
  PanelLeftClose,
  Sparkles,
  MessageCircle,
  Star,
  Database,
  RefreshCw,
  Trash2,
  HardDrive,
  Layers,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";

type ChatViewMode = "chats" | "assistant";

export interface CurrentPageInfo {
  sectionLabel: string;
  sectionIcon: React.ReactNode;
  sectionColor: string;
  itemLabel?: string;
  itemHref?: string;
}

interface TopBarProps {
  navCollapsed: boolean;
  chatCollapsed: boolean;
  chatViewMode: ChatViewMode;
  chatUnreadCount?: number;
  currentPage?: CurrentPageInfo;
  onToggleNavCollapse: () => void;
  onToggleChatCollapse: () => void;
  onChatViewModeChange: (mode: ChatViewMode) => void;
}

export function TopBar({ 
  navCollapsed, 
  chatCollapsed, 
  chatViewMode, 
  chatUnreadCount = 0, 
  currentPage, 
  onToggleNavCollapse, 
  onToggleChatCollapse, 
  onChatViewModeChange 
}: TopBarProps) {
  const { user, organization, resetDemo } = useDemo();
  const { status, resetToDefaults } = useDemoSync();
  
  const isSyncing = status === 'loading';

  const getUserInitials = () => {
    const name = user.full_name || user.email || "Demo";
    return name
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getUserName = () => {
    return user.full_name || user.email?.split("@")[0] || "Demo User";
  };

  const handleResetDemo = async () => {
    if (confirm('Reset all demo data? This will restore the original demo content.')) {
      await resetToDefaults();
      resetDemo();
    }
  };

  const handleSignup = () => {
    window.location.href = '/signup';
  };

  return (
    <header className="h-16 flex items-center shrink-0">
      {/* Logo Section - matches nav sidebar width */}
      <div 
        className={`${navCollapsed ? "w-16" : "w-64"} px-3 flex items-center ${navCollapsed ? "justify-center" : "justify-between"} h-full transition-all duration-200 bg-slate-900`}
      >
        <div className="flex items-center gap-2.5">
          <SuperLogoMark size={32} variant="blue" />
          {!navCollapsed && (
            <span className="text-lg font-semibold tracking-tight text-white">
              super.business
            </span>
          )}
        </div>
        {!navCollapsed && (
          <button
            onClick={onToggleNavCollapse}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors text-slate-400"
            title="Collapse sidebar"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Main Header Section */}
      <div className="flex-1 px-6 flex items-center justify-between h-full bg-white border-b border-slate-200/80">
        {/* Section Info */}
        <div className="flex items-center gap-4 flex-1">
          {/* Current Section Badge */}
          {currentPage && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100/80 rounded-lg">
                <div className={`${currentPage.sectionColor}`}>
                  {currentPage.sectionIcon}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-medium text-slate-700">{currentPage.sectionLabel}</span>
                  {currentPage.itemLabel && (
                    <>
                      <span className="text-slate-400">/</span>
                      <span className="text-sm text-slate-500">{currentPage.itemLabel}</span>
                    </>
                  )}
                </div>
              </div>
              
              {/* Star toggle for current item (decorative in demo) */}
              {currentPage.itemHref && currentPage.itemLabel && (
                <button
                  className="w-8 h-8 flex items-center justify-center rounded-full border-2 border-slate-300 bg-white hover:border-slate-400 hover:bg-slate-50 transition-colors"
                  title="Add to favorites"
                >
                  <Star
                    className="w-4 h-4 text-slate-400"
                    strokeWidth={2}
                    fill="none"
                  />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* User & Organization Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2.5 px-2 py-1 hover:bg-slate-100 rounded-full transition-colors">
                <div className="relative">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-medium">
                    {getUserInitials()}
                  </div>
                </div>
                <span className="text-sm font-medium text-slate-700">
                  {organization.name}
                </span>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              {/* User Section */}
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{getUserName()}</p>
                  <p className="text-xs leading-none text-slate-500">{user.email}</p>
                </div>
              </DropdownMenuLabel>

              <DropdownMenuSeparator />

              {/* Organization Section with Submenu */}
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <Building2 className="h-4 w-4 mr-2" />
                  {organization.name}
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuItem className="flex items-center justify-between">
                    <span>{organization.name}</span>
                    <Check className="h-4 w-4 text-emerald-500" />
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignup}>
                    <Sparkles className="h-4 w-4 mr-2 text-purple-500" />
                    Create Your Organization
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>

              <DropdownMenuSeparator />

              {/* Account Options */}
              <DropdownMenuItem asChild>
                <Link href="/settings">
                  <User className="h-4 w-4 mr-2" />
                  Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/settings">
                  <Settings className="h-4 w-4 mr-2" />
                  Settings
                </Link>
              </DropdownMenuItem>
              
              {/* Local Cache Submenu */}
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <Database className="h-4 w-4 mr-2" />
                  Local Cache
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="w-64">
                  {/* Status header */}
                  <div className="px-3 py-2 border-b">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-700">Cache Status</span>
                      <span className={`text-xs ${isSyncing ? 'text-blue-600' : 'text-emerald-600'}`}>
                        {isSyncing ? 'Loading...' : 'Ready'}
                      </span>
                    </div>
                  </div>
                  
                  {/* Stats */}
                  <div className="p-3 space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-slate-50 rounded-lg p-2">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <Layers className="w-3 h-3 text-emerald-500" />
                          <span className="text-[10px] text-slate-500 uppercase">Mode</span>
                        </div>
                        <div className="text-sm font-semibold text-slate-700">
                          Demo
                        </div>
                      </div>
                      <div className="bg-slate-50 rounded-lg p-2">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <HardDrive className="w-3 h-3 text-blue-500" />
                          <span className="text-[10px] text-slate-500 uppercase">Storage</span>
                        </div>
                        <div className="text-sm font-semibold text-slate-700">
                          Local Only
                        </div>
                      </div>
                    </div>
                    
                    <p className="text-[10px] text-slate-500">
                      Changes are stored in your browser and won&apos;t sync to the cloud.
                    </p>
                  </div>
                  
                  <DropdownMenuSeparator />
                  
                  {/* Actions */}
                  <DropdownMenuItem onClick={handleResetDemo}>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Reset Demo Data
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleResetDemo} className="text-red-600">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Clear All Data
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>

              <DropdownMenuSeparator />

              {/* Sign Up CTA */}
              <DropdownMenuItem onClick={handleSignup} className="text-purple-600 font-medium">
                <Sparkles className="h-4 w-4 mr-2" />
                Sign Up for Full Access
              </DropdownMenuItem>
              
              <DropdownMenuSeparator />

              {/* Logout - redirects to signup in demo */}
              <DropdownMenuItem onClick={handleSignup} className="text-slate-500">
                <LogOut className="h-4 w-4 mr-2" />
                Exit Demo
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Chat Toggle Section - matches chat sidebar width */}
      <div 
        className={`${chatCollapsed ? "w-16" : "w-80"} border-l border-slate-200/80 h-full transition-all duration-200 bg-white border-b border-b-slate-200/80 flex items-center gap-2 px-3`}
      >
        <button
          onClick={onToggleChatCollapse}
          className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-500"
          title={chatCollapsed ? "Expand chat" : "Collapse chat"}
        >
          {chatCollapsed ? (
            <PanelRight className="w-4 h-4" />
          ) : (
            <PanelRightClose className="w-4 h-4" />
          )}
        </button>
        {!chatCollapsed && (
          <div className="flex items-center bg-slate-100 rounded-lg p-0.5 flex-1">
            <button
              onClick={() => onChatViewModeChange("assistant")}
              className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium transition-colors ${
                chatViewMode === "assistant" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Assistant</span>
            </button>
            <button
              onClick={() => onChatViewModeChange("chats")}
              className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium transition-colors ${
                chatViewMode === "chats" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Chats</span>
              {chatUnreadCount > 0 && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  chatViewMode === "chats" ? "bg-emerald-500 text-white" : "bg-emerald-500/20 text-emerald-600"
                }`}>
                  {chatUnreadCount}
                </span>
              )}
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
