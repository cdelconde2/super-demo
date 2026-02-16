"use client"

import { useState } from "react"
import { PipelineKanban, DealDetailModal, Deal } from "@/components/pipeline"

// Rich demo deals data - aspirational companies we'd love to work with
const demoDeals: Deal[] = [
  // Discovery Stage
  {
    id: "deal-1",
    name: "Enterprise Platform Migration",
    stage: "discovery",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    data: {
      company: "Airbnb",
      contactName: "Brian Chesky",
      contactEmail: "brian@airbnb.com",
      value: 850000,
      probability: 20,
      expectedClose: new Date(Date.now() + 1000 * 60 * 60 * 24 * 90).toISOString(),
      source: "Inbound - Website",
      description: "Looking to consolidate their operational tools across 50+ countries. Currently using 12 different platforms for team coordination.",
      tags: ["Enterprise", "High Priority"],
    }
  },
  {
    id: "deal-2",
    name: "Regional Rollout",
    stage: "discovery",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
    data: {
      company: "Shopify",
      contactName: "Tobi Lütke",
      contactEmail: "tobi@shopify.com",
      value: 420000,
      probability: 25,
      expectedClose: new Date(Date.now() + 1000 * 60 * 60 * 24 * 75).toISOString(),
      source: "Referral",
      description: "Interested in deploying Super across their merchant success teams. Initial pilot for 200 users.",
      tags: ["Pilot", "E-commerce"],
    }
  },
  {
    id: "deal-3",
    name: "Team Coordination Suite",
    stage: "discovery",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(),
    data: {
      company: "Figma",
      contactName: "Dylan Field",
      contactEmail: "dylan@figma.com",
      value: 180000,
      probability: 15,
      expectedClose: new Date(Date.now() + 1000 * 60 * 60 * 24 * 120).toISOString(),
      source: "Conference - Config 2024",
      description: "Met at Config. Interested in how Super can help their remote design teams coordinate better.",
      tags: ["Design", "Remote-first"],
    }
  },
  
  // Proposal Stage
  {
    id: "deal-4",
    name: "Global Operations Platform",
    stage: "proposal",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 25).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    data: {
      company: "Stripe",
      contactName: "Patrick Collison",
      contactEmail: "patrick@stripe.com",
      value: 1200000,
      probability: 45,
      expectedClose: new Date(Date.now() + 1000 * 60 * 60 * 24 * 60).toISOString(),
      source: "Partner Referral",
      description: "Comprehensive proposal sent for global deployment. They want to replace Notion + Slack + Monday with a unified solution.",
      tags: ["Enterprise", "Strategic"],
    }
  },
  {
    id: "deal-5",
    name: "Engineering Ops Bundle",
    stage: "proposal",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 20).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4).toISOString(),
    data: {
      company: "Linear",
      contactName: "Karri Saarinen",
      contactEmail: "karri@linear.app",
      value: 250000,
      probability: 55,
      expectedClose: new Date(Date.now() + 1000 * 60 * 60 * 24 * 45).toISOString(),
      source: "Inbound - Product Hunt",
      description: "Love our approach. Proposal includes full integration with their Linear workflow. They want Super for everything except issue tracking.",
      tags: ["Product Team", "Integration"],
    }
  },
  {
    id: "deal-6",
    name: "Marketing Team Expansion",
    stage: "proposal",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 18).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
    data: {
      company: "Notion Labs",
      contactName: "Ivan Zhao",
      contactEmail: "ivan@notion.so",
      value: 320000,
      probability: 40,
      expectedClose: new Date(Date.now() + 1000 * 60 * 60 * 24 * 50).toISOString(),
      source: "Direct Outreach",
      description: "Ironic but true - they want to use Super for CRM and project management while keeping Notion for docs.",
      tags: ["Marketing", "Partial Deployment"],
    }
  },
  
  // Negotiation Stage
  {
    id: "deal-7",
    name: "Enterprise License Agreement",
    stage: "negotiation",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 40).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(),
    data: {
      company: "OpenAI",
      contactName: "Sam Altman",
      contactEmail: "sam@openai.com",
      value: 2500000,
      probability: 75,
      expectedClose: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString(),
      source: "Strategic Partnership",
      description: "Final contract negotiation. They want preferential API access and co-marketing rights. Legal review in progress.",
      tags: ["Strategic", "AI Partner", "Enterprise"],
    }
  },
  {
    id: "deal-8",
    name: "Developer Platform Integration",
    stage: "negotiation",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 35).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    data: {
      company: "Vercel",
      contactName: "Guillermo Rauch",
      contactEmail: "rauchg@vercel.com",
      value: 450000,
      probability: 80,
      expectedClose: new Date(Date.now() + 1000 * 60 * 60 * 24 * 21).toISOString(),
      source: "Twitter DM",
      description: "Almost done! Negotiating volume discounts and custom SLA for their 500+ person team. Very excited about AI features.",
      tags: ["Developer Tools", "High Velocity"],
    }
  },
  {
    id: "deal-9",
    name: "Growth Team Package",
    stage: "negotiation",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(),
    data: {
      company: "Y Combinator",
      contactName: "Garry Tan",
      contactEmail: "garry@ycombinator.com",
      value: 380000,
      probability: 70,
      expectedClose: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14).toISOString(),
      source: "Network",
      description: "Want to offer Super to all YC companies at preferential rates. Discussing partnership terms and batch discounts.",
      tags: ["Partnership", "Startup Ecosystem"],
    }
  },
  
  // Closed Won
  {
    id: "deal-10",
    name: "Full Platform Deployment",
    stage: "closed_won",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
    data: {
      company: "Anthropic",
      contactName: "Dario Amodei",
      contactEmail: "dario@anthropic.com",
      value: 1800000,
      probability: 100,
      expectedClose: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
      source: "Strategic Partnership",
      description: "🎉 Signed! 3-year enterprise agreement. Full deployment across all teams. Integration with Claude for internal workflows.",
      tags: ["AI Partner", "Strategic Win", "Enterprise"],
    }
  },
  {
    id: "deal-11",
    name: "Design Systems Team",
    stage: "closed_won",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 45).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
    data: {
      company: "Framer",
      contactName: "Koen Bok",
      contactEmail: "koen@framer.com",
      value: 240000,
      probability: 100,
      expectedClose: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
      source: "Inbound - Blog",
      description: "✅ Won! They loved how Super handles design handoffs. Already seeing 40% productivity improvement in first month.",
      tags: ["Design", "Quick Win"],
    }
  },
  {
    id: "deal-12",
    name: "Global Commerce Operations",
    stage: "closed_won",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 55).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14).toISOString(),
    data: {
      company: "Gumroad",
      contactName: "Sahil Lavingia",
      contactEmail: "sahil@gumroad.com",
      value: 95000,
      probability: 100,
      expectedClose: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14).toISOString(),
      source: "Twitter",
      description: "✅ Small but mighty! Sahil tweeted about us which drove tons of awareness. Happy customer, great advocate.",
      tags: ["Creator Economy", "Influencer"],
    }
  },
  {
    id: "deal-13",
    name: "DevOps Transformation",
    stage: "closed_won",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 50).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
    data: {
      company: "Railway",
      contactName: "Jake Cooper",
      contactEmail: "jake@railway.app",
      value: 180000,
      probability: 100,
      expectedClose: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
      source: "Product Hunt",
      description: "✅ Great fit! Using Super for everything except deployment pipelines. Team loves the unified inbox.",
      tags: ["Infrastructure", "DevOps"],
    }
  },
]

export default function PipelinePage() {
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null)
  const [deals, setDeals] = useState<Deal[]>(demoDeals)

  const handleDealMove = (dealId: string, newStage: string) => {
    setDeals(prev => prev.map(deal => 
      deal.id === dealId 
        ? { ...deal, stage: newStage as Deal["stage"], updated_at: new Date().toISOString() }
        : deal
    ))
  }

  const handleDealSave = (updatedDeal: Deal) => {
    setDeals(prev => prev.map(deal => 
      deal.id === updatedDeal.id ? updatedDeal : deal
    ))
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-200 bg-white">
        <h1 className="text-2xl font-bold text-slate-900">Sales Pipeline</h1>
        <p className="text-sm text-slate-500">Track and manage your deals through every stage</p>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 overflow-hidden">
        <PipelineKanban
          deals={deals}
          onDealMove={handleDealMove}
          onDealClick={setSelectedDeal}
          onDealAction={(action, deal) => {
            if (action === "view" || action === "edit") {
              setSelectedDeal(deal)
            }
          }}
        />
      </div>

      {/* Deal Detail Modal */}
      {selectedDeal && (
        <DealDetailModal
          deal={selectedDeal}
          onClose={() => setSelectedDeal(null)}
          onSave={handleDealSave}
        />
      )}
    </div>
  )
}
