"use client"

/**
 * DemoContext - Provides mock user, organization, and permissions for demo mode
 * 
 * Replaces:
 * - OrganizationProvider (from super-web)
 * - PermissionsProvider (from super-web)
 * - PreferencesProvider (from super-web)
 */

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'

// ============================================================================
// Types
// ============================================================================

export interface DemoUser {
  id: string
  email: string
  full_name: string
  avatar_url: string | null
}

export interface DemoOrganization {
  id: string
  name: string
  logo_url: string | null
  role: string
  membership_id: string
  created_at: string
}

export interface DemoPreferences {
  sidebarCollapsed: boolean
  chatCollapsed: boolean
  theme: 'light' | 'dark' | 'system'
  favorites: string[]
}

interface DemoContextValue {
  // User & Organization
  user: DemoUser
  organization: DemoOrganization
  
  // Permissions (always granted in demo)
  hasPermission: (permission: string) => boolean
  isAdmin: boolean
  role: string
  
  // Preferences
  preferences: DemoPreferences
  setPreference: <K extends keyof DemoPreferences>(key: K, value: DemoPreferences[K]) => void
  
  // Demo-specific
  isDemoMode: true
  resetDemo: () => void
}

// ============================================================================
// Mock Data
// ============================================================================

const DEMO_USER: DemoUser = {
  id: 'demo-user-001',
  email: 'visitor@demo.super-ware.com',
  full_name: 'Demo Visitor',
  avatar_url: null,
}

const DEMO_ORGANIZATION: DemoOrganization = {
  id: 'demo-org-001',
  name: 'Demo Workspace',
  logo_url: null,
  role: 'admin',
  membership_id: 'demo-member-001',
  created_at: new Date().toISOString(),
}

const DEFAULT_PREFERENCES: DemoPreferences = {
  sidebarCollapsed: false,
  chatCollapsed: false,
  theme: 'system',
  favorites: [],
}

// ============================================================================
// Context
// ============================================================================

const DemoContext = createContext<DemoContextValue | null>(null)

// ============================================================================
// Provider
// ============================================================================

interface DemoProviderProps {
  children: ReactNode
  onReset?: () => void
}

export function DemoProvider({ children, onReset }: DemoProviderProps) {
  // Load preferences from localStorage if available
  const [preferences, setPreferences] = useState<DemoPreferences>(() => {
    if (typeof window === 'undefined') return DEFAULT_PREFERENCES
    
    try {
      const stored = localStorage.getItem('demo_preferences')
      if (stored) {
        return { ...DEFAULT_PREFERENCES, ...JSON.parse(stored) }
      }
    } catch {
      // Ignore errors
    }
    return DEFAULT_PREFERENCES
  })

  // Update a single preference
  const setPreference = useCallback(<K extends keyof DemoPreferences>(
    key: K,
    value: DemoPreferences[K]
  ) => {
    setPreferences(prev => {
      const next = { ...prev, [key]: value }
      
      // Persist to localStorage
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('demo_preferences', JSON.stringify(next))
        } catch {
          // Ignore errors
        }
      }
      
      return next
    })
  }, [])

  // In demo mode, all permissions are granted
  const hasPermission = useCallback((_permission: string): boolean => {
    return true
  }, [])

  // Reset demo to initial state
  const resetDemo = useCallback(() => {
    // Clear preferences
    setPreferences(DEFAULT_PREFERENCES)
    if (typeof window !== 'undefined') {
      localStorage.removeItem('demo_preferences')
    }
    
    // Call external reset handler (for sync provider)
    onReset?.()
  }, [onReset])

  const value: DemoContextValue = {
    user: DEMO_USER,
    organization: DEMO_ORGANIZATION,
    hasPermission,
    isAdmin: true,
    role: 'admin',
    preferences,
    setPreference,
    isDemoMode: true,
    resetDemo,
  }

  return (
    <DemoContext.Provider value={value}>
      {children}
    </DemoContext.Provider>
  )
}

// ============================================================================
// Hooks
// ============================================================================

export function useDemo(): DemoContextValue {
  const context = useContext(DemoContext)
  if (!context) {
    throw new Error('useDemo must be used within a DemoProvider')
  }
  return context
}

// Compatibility hooks (match super-web's API)
export function useOrganization() {
  const { user, organization } = useDemo()
  return {
    profile: user,
    currentOrganization: organization,
    organizations: [organization],
    systemConfigs: {},
  }
}

export function useCurrentOrganization() {
  const { organization } = useDemo()
  return organization
}

export function useProfile() {
  const { user } = useDemo()
  return user
}

export function usePermissions() {
  const { hasPermission, isAdmin, role } = useDemo()
  return {
    hasPermission,
    canRead: () => true,
    canWrite: () => true,
    canExecute: () => true,
    isAdmin,
    role,
  }
}

export function usePreferences() {
  const { preferences, setPreference } = useDemo()
  return { preferences, setPreference }
}
