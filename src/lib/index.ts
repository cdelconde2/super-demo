// Context and providers
export { DemoProvider, useDemo, useOrganization, useCurrentOrganization, useProfile, usePermissions, usePreferences } from './demo-context'
export type { DemoUser, DemoOrganization, DemoPreferences } from './demo-context'

// Sync
export { DemoSyncProvider, useDemoSync, useDemoSyncContext, useSystemData } from './demo-sync'
export type { DemoSyncStatus, DemoSyncContextValue } from './demo-sync'

// Local cache
export { DemoLocalCache, getDemoLocalCache } from './demo-local-cache'

// Types
export type { Entity, EntitySchema, ViewConfig, CachedSystemData, DemoDataBundle } from './types'

// Utils
export { cn } from './utils'
