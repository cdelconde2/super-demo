"use client"

/**
 * DemoSyncProvider - Manages demo data loading and local-only storage
 * 
 * Key differences from SyncProvider:
 * - Loads initial data from static JSON bundle, not API
 * - No push sync - all changes stay local
 * - Supports reset to default demo data
 */

import React, { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react'
import { DemoLocalCache, getDemoLocalCache } from './demo-local-cache'
import type { CachedSystemData, DemoDataBundle, Entity, EntitySchema, ViewConfig } from './types'

export type DemoSyncStatus = 'loading' | 'ready' | 'error'

export interface InboxData {
  categories: Array<{ id: string; label: string; icon: string; color: string }>
  threads: Array<{
    id: string
    category: string
    subject: string
    from: { name: string; email: string }
    snippet: string
    timestamp: string
    unread: boolean
    messages: Array<{
      id: string
      from: { name: string; email: string }
      to: Array<{ name: string; email: string }>
      timestamp: string
      body_html: string
    }>
  }>
}

export interface DemoSyncContextValue {
  /** The cache instance */
  cache: DemoLocalCache | null
  /** Whether the cache is ready for use */
  isReady: boolean
  /** Whether initial data is loading */
  isLoading: boolean
  /** Current status */
  status: DemoSyncStatus
  /** Error message if any */
  error: string | null
  /** Get cached system data */
  getSystemData: (systemKey: string) => Promise<CachedSystemData | null>
  /** Save system data (local only) */
  saveSystemData: (systemKey: string, data: Omit<CachedSystemData, 'systemKey' | 'timestamp'>) => Promise<void>
  /** Update a single entity (local only) */
  updateEntity: (systemKey: string, entity: Entity) => Promise<void>
  /** Delete an entity (local only) */
  deleteEntity: (systemKey: string, entityId: string) => Promise<void>
  /** Reset to default demo data */
  resetToDefaults: () => Promise<void>
  /** Get all entity schemas */
  getEntitySchemas: () => Promise<EntitySchema[] | null>
  /** Get all view configs */
  getViewConfigs: () => Promise<Record<string, ViewConfig> | null>
  /** Get inbox data (categories and threads) */
  getInboxData: () => Promise<InboxData | null>
}

const DemoSyncContext = createContext<DemoSyncContextValue | null>(null)

interface DemoSyncProviderProps {
  children: ReactNode
  /** URL to demo data bundle (defaults to /demo-data/bundle.json) */
  bundleUrl?: string
}

/**
 * Load demo data from bundle and populate cache
 */
async function loadDemoDataBundle(cache: DemoLocalCache, bundleUrl: string): Promise<void> {
  console.log('[DemoSync] Loading demo data bundle...')
  
  // Add cache-busting query parameter to force fresh data
  const cacheBustUrl = `${bundleUrl}?t=${Date.now()}`
  const response = await fetch(cacheBustUrl, { cache: 'no-store' })
  if (!response.ok) {
    throw new Error(`Failed to load demo data: ${response.status}`)
  }
  
  const bundle: DemoDataBundle = await response.json()
  console.log('[DemoSync] Loaded bundle version:', bundle.version)
  
  // Save entity schemas
  if (bundle.entitySchemas) {
    const schemas = Object.values(bundle.entitySchemas)
    await cache.saveEntitySchemas(schemas)
    console.log('[DemoSync] Saved', schemas.length, 'entity schemas')
  }
  
  // Save view configs
  if (bundle.viewConfigs) {
    await cache.saveViewConfigs(bundle.viewConfigs)
    console.log('[DemoSync] Saved', Object.keys(bundle.viewConfigs).length, 'view configs')
  }
  
  // Save entities by system
  if (bundle.entities) {
    for (const [systemKey, entities] of Object.entries(bundle.entities)) {
      const config = bundle.viewConfigs?.[systemKey] || null
      
      // Special handling for inbox which has a different structure
      if (systemKey === 'inbox' && !Array.isArray(entities)) {
        const inboxData = entities as unknown as { categories: unknown[]; threads: unknown[] }
        await cache.saveSystemData(systemKey, {
          activated: true,
          config,
          entities: inboxData as unknown as Entity[],
          total: inboxData.threads?.length || 0,
        })
        console.log(`[DemoSync] Saved inbox data with ${inboxData.threads?.length || 0} threads`)
      } else if (Array.isArray(entities)) {
        await cache.saveSystemData(systemKey, {
          activated: true,
          config,
          entities,
          total: entities.length,
        })
        console.log(`[DemoSync] Saved ${entities.length} entities for ${systemKey}`)
      }
    }
  }
  
  // Mark as loaded
  await cache.markDataLoaded()
  console.log('[DemoSync] Demo data bundle loaded successfully')
}

export function DemoSyncProvider({
  children,
  bundleUrl = '/demo-data/bundle.json',
}: DemoSyncProviderProps) {
  const [cache, setCache] = useState<DemoLocalCache | null>(null)
  const [isReady, setIsReady] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [status, setStatus] = useState<DemoSyncStatus>('loading')
  const [error, setError] = useState<string | null>(null)

  // Initialize cache and load demo data
  useEffect(() => {
    let mounted = true

    async function init() {
      try {
        const cacheInstance = getDemoLocalCache()
        await cacheInstance.open()
        
        if (!mounted) return
        setCache(cacheInstance)
        
        // Check if we already have demo data
        const hasData = await cacheInstance.hasData()
        
        if (!hasData) {
          // First visit - load demo data bundle
          console.log('[DemoSync] First visit, loading demo data...')
          await loadDemoDataBundle(cacheInstance, bundleUrl)
        } else {
          console.log('[DemoSync] Demo data already loaded')
        }
        
        if (!mounted) return
        setIsReady(true)
        setIsLoading(false)
        setStatus('ready')
        setError(null)
      } catch (err) {
        console.error('[DemoSync] Initialization error:', err)
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Failed to initialize demo')
          setStatus('error')
          setIsLoading(false)
          // Still mark as ready so the app can render
          setIsReady(true)
        }
      }
    }

    init()

    return () => {
      mounted = false
    }
  }, [bundleUrl])

  // Get system data from cache
  const getSystemData = useCallback(async (systemKey: string): Promise<CachedSystemData | null> => {
    if (!cache) return null
    return cache.getSystemData(systemKey)
  }, [cache])

  // Save system data (local only)
  const saveSystemData = useCallback(async (
    systemKey: string,
    data: Omit<CachedSystemData, 'systemKey' | 'timestamp'>
  ): Promise<void> => {
    if (!cache) return
    await cache.saveSystemData(systemKey, data)
  }, [cache])

  // Update a single entity
  const updateEntity = useCallback(async (systemKey: string, entity: Entity): Promise<void> => {
    if (!cache) return
    await cache.updateEntity(systemKey, entity)
  }, [cache])

  // Delete an entity
  const deleteEntity = useCallback(async (systemKey: string, entityId: string): Promise<void> => {
    if (!cache) return
    await cache.deleteEntity(systemKey, entityId)
  }, [cache])

  // Reset to default demo data
  const resetToDefaults = useCallback(async (): Promise<void> => {
    console.log('[DemoSync] Resetting to default demo data...')
    setIsLoading(true)
    setStatus('loading')
    
    try {
      // Delete the entire database for a complete reset
      await DemoLocalCache.deleteDatabase()
      
      // Force a hard reload to reinitialize everything
      window.location.reload()
    } catch (err) {
      console.error('[DemoSync] Reset error:', err)
      setError(err instanceof Error ? err.message : 'Failed to reset demo')
      setStatus('error')
      setIsLoading(false)
    }
  }, [])

  // Get entity schemas
  const getEntitySchemas = useCallback(async (): Promise<EntitySchema[] | null> => {
    if (!cache) return null
    return cache.getEntitySchemas()
  }, [cache])

  // Get view configs
  const getViewConfigs = useCallback(async (): Promise<Record<string, ViewConfig> | null> => {
    if (!cache) return null
    return cache.getViewConfigs()
  }, [cache])

  // Get inbox data
  const getInboxData = useCallback(async (): Promise<InboxData | null> => {
    if (!cache) return null
    const systemData = await cache.getSystemData('inbox')
    if (!systemData) return null
    // The inbox data is stored as an object with categories and threads
    const inboxData = systemData.entities as unknown as InboxData
    return inboxData
  }, [cache])

  const value: DemoSyncContextValue = {
    cache,
    isReady,
    isLoading,
    status,
    error,
    getSystemData,
    saveSystemData,
    updateEntity,
    deleteEntity,
    resetToDefaults,
    getEntitySchemas,
    getViewConfigs,
    getInboxData,
  }

  return (
    <DemoSyncContext.Provider value={value}>
      {children}
    </DemoSyncContext.Provider>
  )
}

/**
 * Hook to access the demo sync context
 */
export function useDemoSync(): DemoSyncContextValue {
  const context = useContext(DemoSyncContext)
  if (!context) {
    throw new Error('useDemoSync must be used within a DemoSyncProvider')
  }
  return context
}

/**
 * Hook to access demo sync context (nullable, for optional usage)
 */
export function useDemoSyncContext(): DemoSyncContextValue | null {
  return useContext(DemoSyncContext)
}

/**
 * Hook to get system data with loading state
 */
export function useSystemData(systemKey: string) {
  const { getSystemData, isReady } = useDemoSync()
  const [data, setData] = useState<CachedSystemData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isReady) return

    let mounted = true
    
    async function load() {
      setLoading(true)
      const result = await getSystemData(systemKey)
      if (mounted) {
        setData(result)
        setLoading(false)
      }
    }

    load()

    return () => {
      mounted = false
    }
  }, [systemKey, isReady, getSystemData])

  return { data, loading, isReady }
}
