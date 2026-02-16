/**
 * Core types for the demo application
 */

export interface Entity {
  id: string
  name: string
  status: 'active' | 'archived' | 'deleted'
  created_at: string
  updated_at: string
  data: Record<string, unknown>
}

export interface EntitySchema {
  id: string
  key: string
  name: string
  name_plural: string
  description?: string
  icon?: string
  fields: SchemaField[]
}

export interface SchemaField {
  key: string
  name: string
  type: string
  required?: boolean
  options?: string[]
}

export interface ViewConfig {
  key: string
  entityLabel: {
    singular: string
    plural: string
  }
  list?: {
    columns: ColumnConfig[]
    filters?: FilterOption[]
  }
  detail?: {
    sections: DetailSectionConfig[]
  }
}

export interface ColumnConfig {
  key: string
  label: string
  type: string
  width?: number
  sortable?: boolean
}

export interface FilterOption {
  key: string
  label: string
  type: string
  options?: Array<{ value: string; label: string }>
}

export interface DetailSectionConfig {
  type: string
  title?: string
  fields?: string[]
}

export interface CachedSystemData {
  systemKey: string
  activated: boolean
  config: ViewConfig | null
  entities: Entity[]
  total: number
  timestamp: number
}

export interface DemoDataBundle {
  version: string
  entities: Record<string, Entity[]>
  entitySchemas: Record<string, EntitySchema>
  viewConfigs: Record<string, ViewConfig>
}
