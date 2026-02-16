// Pipeline and Deal Types for Demo

export interface DealData {
  company?: string
  contactName?: string
  contactEmail?: string
  value?: number
  probability?: number
  expectedClose?: string
  description?: string
  source?: string
  tags?: string[]
  lastActivity?: string
  [key: string]: unknown
}

export interface Deal {
  id: string
  name: string
  stage: "discovery" | "proposal" | "negotiation" | "closed_won" | "closed_lost"
  created_at: string
  updated_at: string
  data: DealData
}

// Pipeline stage configuration
export interface PipelineStage {
  id: string
  label: string
  color: "slate" | "blue" | "violet" | "emerald" | "amber" | "red" | "teal"
  probability: number
}

export const PIPELINE_STAGES: PipelineStage[] = [
  { id: "discovery", label: "Discovery", color: "slate", probability: 20 },
  { id: "proposal", label: "Proposal", color: "blue", probability: 40 },
  { id: "negotiation", label: "Negotiation", color: "violet", probability: 70 },
  { id: "closed_won", label: "Closed Won", color: "emerald", probability: 100 },
]

// Helper to calculate pipeline value
export function calculatePipelineValue(deals: Deal[]): number {
  return deals.reduce((sum, deal) => sum + (deal.data.value || 0), 0)
}

// Helper to calculate weighted pipeline value
export function calculateWeightedPipelineValue(deals: Deal[]): number {
  return deals.reduce((sum, deal) => {
    const probability = deal.data.probability || 0
    const value = deal.data.value || 0
    return sum + (value * probability / 100)
  }, 0)
}

// Helper to format currency
export function formatCurrency(value: number, compact = false): string {
  if (compact) {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`
    }
    if (value >= 1000) {
      return `$${(value / 1000).toFixed(0)}k`
    }
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}
