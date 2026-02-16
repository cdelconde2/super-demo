/**
 * DemoLocalCache - IndexedDB wrapper for demo mode
 * 
 * Key differences from WebLocalCache:
 * - Uses a separate database name (super_demo_cache)
 * - No TTL expiration (demo data persists until reset)
 * - Supports reset to default demo data
 */

import type { Entity, EntitySchema, ViewConfig, CachedSystemData } from './types'

const DB_NAME = 'super_demo_cache'
const DB_VERSION = 1

interface CachedEntitySchemas {
  schemas: EntitySchema[]
  timestamp: number
}

interface CachedViewConfigs {
  configs: Record<string, ViewConfig>
  timestamp: number
}

export class DemoLocalCache {
  private db: IDBDatabase | null = null

  /**
   * Open/create the demo database
   */
  async open(): Promise<void> {
    if (this.db) return

    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        console.warn('[DemoLocalCache] IndexedDB not available')
        resolve()
        return
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION)

      request.onerror = () => {
        console.error('[DemoLocalCache] Failed to open database:', request.error)
        reject(request.error)
      }

      request.onsuccess = () => {
        this.db = request.result
        resolve()
      }

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result

        // Store for system data (view_config + entities per system)
        if (!db.objectStoreNames.contains('systems')) {
          db.createObjectStore('systems', { keyPath: 'systemKey' })
        }

        // Store for entity schemas
        if (!db.objectStoreNames.contains('entity_schemas')) {
          db.createObjectStore('entity_schemas', { keyPath: 'id' })
        }

        // Store for metadata
        if (!db.objectStoreNames.contains('metadata')) {
          db.createObjectStore('metadata', { keyPath: 'key' })
        }
      }
    })
  }

  /**
   * Close the database connection
   */
  close(): void {
    if (this.db) {
      this.db.close()
      this.db = null
    }
  }

  /**
   * Check if cache is available
   */
  isOpen(): boolean {
    return this.db !== null
  }

  /**
   * Get cached system data
   * No TTL check - demo data doesn't expire
   */
  async getSystemData(systemKey: string): Promise<CachedSystemData | null> {
    if (!this.db) return null

    return new Promise((resolve) => {
      try {
        const transaction = this.db!.transaction(['systems'], 'readonly')
        const store = transaction.objectStore('systems')
        const request = store.get(systemKey)

        request.onsuccess = () => {
          const data = request.result as CachedSystemData | undefined
          resolve(data || null)
        }

        request.onerror = () => {
          console.warn('[DemoLocalCache] Error reading system data:', request.error)
          resolve(null)
        }
      } catch (err) {
        console.warn('[DemoLocalCache] Error accessing systems store:', err)
        resolve(null)
      }
    })
  }

  /**
   * Save system data to cache
   */
  async saveSystemData(systemKey: string, data: Omit<CachedSystemData, 'systemKey' | 'timestamp'>): Promise<void> {
    if (!this.db) return

    return new Promise((resolve, reject) => {
      try {
        const transaction = this.db!.transaction(['systems'], 'readwrite')
        const store = transaction.objectStore('systems')
        
        const cacheEntry: CachedSystemData = {
          systemKey,
          ...data,
          timestamp: Date.now(),
        }

        const request = store.put(cacheEntry)

        request.onsuccess = () => resolve()
        request.onerror = () => {
          console.warn('[DemoLocalCache] Error saving system data:', request.error)
          reject(request.error)
        }
      } catch (err) {
        console.warn('[DemoLocalCache] Error accessing systems store:', err)
        resolve()
      }
    })
  }

  /**
   * Update a single entity in a system's cache
   */
  async updateEntity(systemKey: string, entity: Entity): Promise<void> {
    const data = await this.getSystemData(systemKey)
    if (!data) return

    const existingIndex = data.entities.findIndex(e => e.id === entity.id)
    if (existingIndex >= 0) {
      data.entities[existingIndex] = entity
    } else {
      data.entities.push(entity)
    }

    await this.saveSystemData(systemKey, {
      activated: data.activated,
      config: data.config,
      entities: data.entities,
      total: data.entities.length,
    })
  }

  /**
   * Delete an entity from a system's cache
   */
  async deleteEntity(systemKey: string, entityId: string): Promise<void> {
    const data = await this.getSystemData(systemKey)
    if (!data) return

    data.entities = data.entities.filter(e => e.id !== entityId)
    
    await this.saveSystemData(systemKey, {
      activated: data.activated,
      config: data.config,
      entities: data.entities,
      total: data.entities.length,
    })
  }

  /**
   * Get cached entity schemas
   */
  async getEntitySchemas(): Promise<EntitySchema[] | null> {
    if (!this.db) return null

    return new Promise((resolve) => {
      try {
        const transaction = this.db!.transaction(['metadata'], 'readonly')
        const store = transaction.objectStore('metadata')
        const request = store.get('entity_schemas')

        request.onsuccess = () => {
          const data = request.result as CachedEntitySchemas & { key: string } | undefined
          resolve(data?.schemas || null)
        }

        request.onerror = () => {
          console.warn('[DemoLocalCache] Error reading entity schemas:', request.error)
          resolve(null)
        }
      } catch (err) {
        console.warn('[DemoLocalCache] Error accessing metadata store:', err)
        resolve(null)
      }
    })
  }

  /**
   * Save entity schemas to cache
   */
  async saveEntitySchemas(schemas: EntitySchema[]): Promise<void> {
    if (!this.db) return

    return new Promise((resolve) => {
      try {
        const transaction = this.db!.transaction(['metadata'], 'readwrite')
        const store = transaction.objectStore('metadata')
        
        const cacheEntry: CachedEntitySchemas & { key: string } = {
          key: 'entity_schemas',
          schemas,
          timestamp: Date.now(),
        }

        const request = store.put(cacheEntry)

        request.onsuccess = () => resolve()
        request.onerror = () => {
          console.warn('[DemoLocalCache] Error saving entity schemas:', request.error)
          resolve()
        }
      } catch (err) {
        console.warn('[DemoLocalCache] Error accessing metadata store:', err)
        resolve()
      }
    })
  }

  /**
   * Get all cached view configs
   */
  async getViewConfigs(): Promise<Record<string, ViewConfig> | null> {
    if (!this.db) return null

    return new Promise((resolve) => {
      try {
        const transaction = this.db!.transaction(['metadata'], 'readonly')
        const store = transaction.objectStore('metadata')
        const request = store.get('view_configs')

        request.onsuccess = () => {
          const data = request.result as CachedViewConfigs & { key: string } | undefined
          resolve(data?.configs || null)
        }

        request.onerror = () => {
          console.warn('[DemoLocalCache] Error reading view configs:', request.error)
          resolve(null)
        }
      } catch (err) {
        console.warn('[DemoLocalCache] Error accessing metadata store:', err)
        resolve(null)
      }
    })
  }

  /**
   * Save view configs to cache
   */
  async saveViewConfigs(configs: Record<string, ViewConfig>): Promise<void> {
    if (!this.db) return

    return new Promise((resolve) => {
      try {
        const transaction = this.db!.transaction(['metadata'], 'readwrite')
        const store = transaction.objectStore('metadata')
        
        const cacheEntry: CachedViewConfigs & { key: string } = {
          key: 'view_configs',
          configs,
          timestamp: Date.now(),
        }

        const request = store.put(cacheEntry)

        request.onsuccess = () => resolve()
        request.onerror = () => {
          console.warn('[DemoLocalCache] Error saving view configs:', request.error)
          resolve()
        }
      } catch (err) {
        console.warn('[DemoLocalCache] Error accessing metadata store:', err)
        resolve()
      }
    })
  }

  /**
   * Check if demo data has been loaded
   */
  async hasData(): Promise<boolean> {
    if (!this.db) return false

    return new Promise((resolve) => {
      try {
        const transaction = this.db!.transaction(['metadata'], 'readonly')
        const store = transaction.objectStore('metadata')
        const request = store.get('demo_loaded')

        request.onsuccess = () => {
          resolve(!!request.result)
        }

        request.onerror = () => {
          resolve(false)
        }
      } catch {
        resolve(false)
      }
    })
  }

  /**
   * Mark demo data as loaded
   */
  async markDataLoaded(): Promise<void> {
    if (!this.db) return

    return new Promise((resolve) => {
      try {
        const transaction = this.db!.transaction(['metadata'], 'readwrite')
        const store = transaction.objectStore('metadata')
        const request = store.put({ key: 'demo_loaded', timestamp: Date.now() })

        request.onsuccess = () => resolve()
        request.onerror = () => resolve()
      } catch {
        resolve()
      }
    })
  }

  /**
   * Clear all cached data (for reset)
   */
  async clear(): Promise<void> {
    if (!this.db) return

    return new Promise((resolve) => {
      try {
        const transaction = this.db!.transaction(['systems', 'metadata'], 'readwrite')
        
        transaction.objectStore('systems').clear()
        transaction.objectStore('metadata').clear()

        transaction.oncomplete = () => resolve()
        transaction.onerror = () => resolve()
      } catch {
        resolve()
      }
    })
  }

  /**
   * Delete the entire database (for full reset)
   */
  static async deleteDatabase(): Promise<void> {
    if (typeof indexedDB === 'undefined') return
    
    return new Promise((resolve) => {
      const request = indexedDB.deleteDatabase(DB_NAME)
      request.onsuccess = () => resolve()
      request.onerror = () => resolve()
      request.onblocked = () => resolve()
    })
  }
}

// Singleton instance
let cacheInstance: DemoLocalCache | null = null

/**
 * Get the demo cache instance (creates one if needed)
 */
export function getDemoLocalCache(): DemoLocalCache {
  if (!cacheInstance) {
    cacheInstance = new DemoLocalCache()
  }
  return cacheInstance
}
