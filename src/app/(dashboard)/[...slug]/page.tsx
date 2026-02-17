"use client"

import { useParams } from "next/navigation"
import { DemoActivationCard } from "@/components/ui/demo-activation-card"

// Feature info for inactive systems - compelling marketing-focused descriptions
// Section colors: Team (blue), Marketing (rose), Digital Presence (violet), Sales (emerald)
// Customer Experience (amber), AI (purple), Ecommerce (sky), Finance (teal), HR (pink), Tools (indigo)
const systemInfo: Record<string, { name: string; description: string; features: string[]; section: string }> = {
  // Team section (blue)
  files: {
    name: "Files",
    description: "Stop losing files in shared drives and email attachments. Super organizes every document with your business context.",
    section: "Team",
    features: [
      "Automatic organization by project, client, and team",
      "Full-text search across all your documents",
      "Version history that never loses your work",
      "Direct links in notes, tasks, and messages",
    ],
  },
  calendar: {
    name: "Calendar",
    description: "Never miss a meeting or deadline. Your schedule, your team's schedule, all in one view.",
    section: "Team",
    features: [
      "Unified calendar across all team members",
      "Automatic meeting scheduling",
      "Calendar integrations with Google and Outlook",
      "Task due dates appear automatically",
    ],
  },
  feed: {
    name: "Activity Feed",
    description: "Stay in the loop without the noise. See what matters across your entire organization.",
    section: "Team",
    features: [
      "Real-time updates from all systems",
      "Filtered views by team or project",
      "Mention notifications that actually work",
      "Activity search and audit trail",
    ],
  },

  // Marketing section (rose)
  brand: {
    name: "Brand",
    description: "Keep everyone on-brand without the brand police. Your visual identity, organized and accessible.",
    section: "Marketing",
    features: [
      "Centralized brand kit with colors, fonts, and logos",
      "Asset library searchable by anyone on the team",
      "Brand guidelines that update everywhere",
      "Ensure consistency across all your content",
    ],
  },
  content: {
    name: "Content",
    description: "Create, schedule, and publish content without the chaos of multiple tools.",
    section: "Marketing",
    features: [
      "Visual content calendar for all channels",
      "Direct publishing to social, email, and blog",
      "Team collaboration with approvals",
      "AI-powered writing assistance",
    ],
  },
  post: {
    name: "Posts",
    description: "One place to schedule everything. Social media, blog posts, and email campaigns.",
    section: "Marketing",
    features: [
      "Multi-platform scheduling",
      "AI-generated variations",
      "Best time suggestions",
      "Performance analytics",
    ],
  },
  channels: {
    name: "Channels",
    description: "Connect all your publishing destinations. Manage social accounts, blogs, and email in one place.",
    section: "Marketing",
    features: [
      "Social media account connections",
      "Blog and website integrations",
      "Email service provider linking",
      "Unified analytics across channels",
    ],
  },

  // Sales section (emerald)
  segments: {
    name: "Segments",
    description: "Turn your customer data into actionable audiences. Build dynamic segments that update in real-time.",
    section: "Sales",
    features: [
      "Smart segmentation based on behavior and attributes",
      "Automatic updates as customer data changes",
      "One-click campaigns to any segment",
      "Track engagement and conversion by segment",
    ],
  },
  outreach: {
    name: "Outreach",
    description: "Automated email sequences that feel personal. Scale your sales without losing the human touch.",
    section: "Sales",
    features: [
      "Multi-step email sequences",
      "Personalization with CRM data",
      "A/B testing for subject lines",
      "Automatic follow-ups",
    ],
  },

  // Digital Presence section (violet)
  analytics: {
    name: "Analytics",
    description: "Finally understand what's working. Super Analytics connects dots across all your business data.",
    section: "Digital Presence",
    features: [
      "Revenue, pipeline, and customer metrics in one view",
      "Track website visitors to closed deals",
      "Team performance and productivity insights",
      "Custom dashboards you'll actually use",
    ],
  },
  websites: {
    name: "Websites",
    description: "Build beautiful websites without code. Landing pages, marketing sites, and more.",
    section: "Digital Presence",
    features: [
      "Drag-and-drop page builder",
      "Mobile-responsive templates",
      "Custom domain support",
      "Built-in analytics and forms",
    ],
  },
  "waiting-list": {
    name: "Waiting Lists",
    description: "Capture leads before you launch. Build anticipation with viral waiting lists.",
    section: "Digital Presence",
    features: [
      "Embeddable signup widgets",
      "Referral tracking for virality",
      "Position notifications",
      "CRM integration automatic",
    ],
  },
  forms: {
    name: "Forms",
    description: "Forms that actually convert. Multi-step, conditional logic, and direct CRM integration.",
    section: "Digital Presence",
    features: [
      "Multi-step form builder",
      "Conditional branching logic",
      "Direct CRM field mapping",
      "Conversion analytics",
    ],
  },
  "feature-flags": {
    name: "Feature Flags",
    description: "Ship with confidence. Roll out features gradually and kill them instantly if needed.",
    section: "Digital Presence",
    features: [
      "Percentage-based rollouts",
      "User targeting rules",
      "Instant toggle capability",
      "A/B test integration",
    ],
  },
  "error-tracking": {
    name: "Error Tracking",
    description: "Know about errors before your customers tell you. Full context for faster fixes.",
    section: "Digital Presence",
    features: [
      "Automatic error capture",
      "Full stack traces",
      "User session context",
      "Alert notifications",
    ],
  },

  // Customer Experience section (amber)
  support: {
    name: "Support",
    description: "Help your customers without losing your mind. All conversations, one inbox, zero context switching.",
    section: "Customer Experience",
    features: [
      "Unified inbox for email, chat, and social",
      "Automatic routing based on content and customer",
      "Knowledge base with AI-powered suggestions",
      "Customer history at your fingertips",
    ],
  },
  "inapp-messaging": {
    name: "In-App Messaging",
    description: "Talk to users where they are. Contextual help, announcements, and live chat in your product.",
    section: "Customer Experience",
    features: [
      "Targeted in-app messages",
      "Live chat widget",
      "Product tours and tooltips",
      "User targeting by segment",
    ],
  },
  "feedback-polls": {
    name: "Feedback & Polls",
    description: "Listen to your customers at scale. NPS, surveys, and feedback that drives decisions.",
    section: "Customer Experience",
    features: [
      "NPS and CSAT surveys",
      "In-app feedback widgets",
      "Sentiment analysis",
      "Feedback linked to CRM",
    ],
  },

  // AI section (purple)
  ai: {
    name: "AI Tools",
    description: "AI that actually knows your business. Super's AI reads your data to help you work smarter.",
    section: "AI",
    features: [
      "Write emails, proposals, and content in your voice",
      "Summarize meetings and extract action items",
      "Answer questions about your business data",
      "Automate repetitive tasks with custom agents",
    ],
  },
  "ai-agents": {
    name: "AI Agents",
    description: "Custom AI assistants for your team. Agents that understand your business and can take action.",
    section: "AI",
    features: [
      "Build custom agents with specific tools",
      "Connect to your business data",
      "Multi-step task automation",
      "Human-in-the-loop when needed",
    ],
  },
  "knowledge-base": {
    name: "Knowledge Base",
    description: "Give AI your business context. Everything your team knows, searchable by AI.",
    section: "AI",
    features: [
      "Semantic search across all content",
      "Automatic knowledge extraction",
      "AI-powered Q&A",
      "Version-controlled knowledge",
    ],
  },

  // Ecommerce section (sky)
  store: {
    name: "Store",
    description: "Sell products and services directly from Super. E-commerce built into your business platform.",
    section: "Ecommerce",
    features: [
      "Beautiful storefronts that match your brand",
      "Inventory management with real-time updates",
      "Integrated payments and invoicing",
      "Customer data flows into your CRM automatically",
    ],
  },
  payments: {
    name: "Payments",
    description: "Accept payments without the complexity. One-time, subscriptions, and invoices.",
    section: "Ecommerce",
    features: [
      "Stripe integration built-in",
      "Subscription management",
      "Automatic invoicing",
      "Payment reminders",
    ],
  },
  shipments: {
    name: "Shipments",
    description: "Ship smarter. Carrier integrations, tracking, and fulfillment from one place.",
    section: "Ecommerce",
    features: [
      "Multi-carrier rate comparison",
      "Automatic tracking updates",
      "Fulfillment workflows",
      "Customer notifications",
    ],
  },

  // Finance section (teal)
  finance: {
    name: "Finance",
    description: "Track money in, money out, and what's committed. Financial clarity without the accounting degree.",
    section: "Finance",
    features: [
      "Connect banks and cards for automatic tracking",
      "Invoice creation and payment reminders",
      "Expense management with receipt capture",
      "Cash flow forecasting with pipeline data",
    ],
  },
  taxes: {
    name: "Tax Management",
    description: "Tax complexity, simplified. Calculate, collect, and report with confidence.",
    section: "Finance",
    features: [
      "Automatic tax calculation",
      "Multi-jurisdiction support",
      "Tax report generation",
      "Compliance tracking",
    ],
  },
  reports: {
    name: "Financial Reports",
    description: "The numbers you need to run your business. P&L, cash flow, and custom reports.",
    section: "Finance",
    features: [
      "Profit & loss statements",
      "Cash flow analysis",
      "Custom report builder",
      "Scheduled report delivery",
    ],
  },

  // HR section (pink)
  hr: {
    name: "HR & People",
    description: "Manage your team with the same elegance as your customers. HR that doesn't feel like HR.",
    section: "HR",
    features: [
      "Org chart and team directory",
      "Time-off tracking and approvals",
      "Performance reviews and goals",
      "Onboarding workflows for new hires",
    ],
  },
  hire: {
    name: "Recruiting",
    description: "Hire the best people. Job posts, applications, and candidate tracking in one place.",
    section: "HR",
    features: [
      "Job posting to multiple boards",
      "Applicant tracking system",
      "Interview scheduling",
      "Hiring pipeline visibility",
    ],
  },
  vacations: {
    name: "Time Off",
    description: "PTO that manages itself. Requests, approvals, and balances without spreadsheets.",
    section: "HR",
    features: [
      "Time-off request workflows",
      "Balance tracking by type",
      "Calendar integration",
      "Manager approvals",
    ],
  },
  payroll: {
    name: "Payroll",
    description: "Pay your team on time, every time. Payroll processing connected to your HR data.",
    section: "HR",
    features: [
      "Automated payroll runs",
      "Tax withholding calculation",
      "Direct deposit",
      "Pay stub generation",
    ],
  },
  benefits: {
    name: "Benefits",
    description: "Benefits administration without the paperwork. Health, retirement, and perks in one place.",
    section: "HR",
    features: [
      "Benefits enrollment",
      "Eligibility tracking",
      "Carrier integrations",
      "Employee self-service",
    ],
  },
  "feedback-reviews": {
    name: "Performance Reviews",
    description: "Grow your team with meaningful feedback. 360 reviews, goals, and continuous feedback.",
    section: "HR",
    features: [
      "360-degree feedback",
      "Goal tracking and OKRs",
      "Review cycle automation",
      "Performance analytics",
    ],
  },

  // Tools section (indigo)
  integrations: {
    name: "Integrations",
    description: "Your tools, connected. Super syncs with everything you already use.",
    section: "Tools",
    features: [
      "1000+ pre-built app integrations",
      "Two-way sync keeps everything updated",
      "Custom webhooks for advanced workflows",
      "Full API access for developers",
    ],
  },
  events: {
    name: "Events",
    description: "See everything that happens in your business. A complete timeline of activity across all systems.",
    section: "Tools",
    features: [
      "Unified activity feed across all tools",
      "Webhook logs for debugging integrations",
      "Audit trail for compliance and security",
      "Custom event triggers for automation",
    ],
  },
  importer: {
    name: "Importer",
    description: "Bring your data home. Import from CSV, Excel, or migrate from other tools.",
    section: "Tools",
    features: [
      "AI-powered column mapping",
      "Duplicate detection",
      "Batch import history",
      "Error handling and retry",
    ],
  },
  processes: {
    name: "Processes",
    description: "Automate the repetitive stuff. Build workflows that run while you sleep.",
    section: "Tools",
    features: [
      "Visual workflow builder",
      "Multiple trigger types",
      "Conditional branching",
      "Run monitoring and logs",
    ],
  },

  // ============================================================================
  // Nested routes (system/*, finance/*, ai/*)
  // These match the exact paths from the sidebar
  // ============================================================================

  // system/* routes - Ecommerce (sky)
  "system/store": {
    name: "Online Store",
    description: "Sell products and services directly from Super. E-commerce built into your business platform.",
    section: "Ecommerce",
    features: [
      "Beautiful storefronts that match your brand",
      "Inventory management with real-time updates",
      "Integrated payments and invoicing",
      "Customer data flows into your CRM automatically",
    ],
  },
  "system/payments": {
    name: "Payments",
    description: "Accept payments without the complexity. One-time, subscriptions, and invoices.",
    section: "Ecommerce",
    features: [
      "Stripe integration built-in",
      "Subscription management",
      "Automatic invoicing",
      "Payment reminders",
    ],
  },
  "system/shipments": {
    name: "Shipments",
    description: "Ship smarter. Carrier integrations, tracking, and fulfillment from one place.",
    section: "Ecommerce",
    features: [
      "Multi-carrier rate comparison",
      "Automatic tracking updates",
      "Fulfillment workflows",
      "Customer notifications",
    ],
  },

  // system/* routes - HR (pink)
  "system/hire": {
    name: "Recruiting",
    description: "Hire the best people. Job posts, applications, and candidate tracking in one place.",
    section: "HR",
    features: [
      "Job posting to multiple boards",
      "Applicant tracking system",
      "Interview scheduling",
      "Hiring pipeline visibility",
    ],
  },
  "system/feedback-reviews": {
    name: "Performance Reviews",
    description: "Grow your team with meaningful feedback. 360 reviews, goals, and continuous feedback.",
    section: "HR",
    features: [
      "360-degree feedback",
      "Goal tracking and OKRs",
      "Review cycle automation",
      "Performance analytics",
    ],
  },
  "system/vacations": {
    name: "Time Off",
    description: "PTO that manages itself. Requests, approvals, and balances without spreadsheets.",
    section: "HR",
    features: [
      "Time-off request workflows",
      "Balance tracking by type",
      "Calendar integration",
      "Manager approvals",
    ],
  },
  "system/payroll": {
    name: "Payroll",
    description: "Pay your team on time, every time. Payroll processing connected to your HR data.",
    section: "HR",
    features: [
      "Automated payroll runs",
      "Tax withholding calculation",
      "Direct deposit",
      "Pay stub generation",
    ],
  },
  "system/benefits": {
    name: "Benefits",
    description: "Benefits administration without the paperwork. Health, retirement, and perks in one place.",
    section: "HR",
    features: [
      "Benefits enrollment",
      "Eligibility tracking",
      "Carrier integrations",
      "Employee self-service",
    ],
  },

  // system/* routes - Customer Experience (amber)
  "system/inapp-messaging": {
    name: "In-App Messaging",
    description: "Talk to users where they are. Contextual help, announcements, and live chat in your product.",
    section: "Customer Experience",
    features: [
      "Targeted in-app messages",
      "Live chat widget",
      "Product tours and tooltips",
      "User targeting by segment",
    ],
  },
  "system/feedback-polls": {
    name: "Feedback & Polls",
    description: "Listen to your customers at scale. NPS, surveys, and feedback that drives decisions.",
    section: "Customer Experience",
    features: [
      "NPS and CSAT surveys",
      "In-app feedback widgets",
      "Sentiment analysis",
      "Feedback linked to CRM",
    ],
  },

  // finance/* routes (teal)
  "finance/money-in": {
    name: "Money In",
    description: "Track every dollar coming in. Invoices, payments, and revenue streams all in one place.",
    section: "Finance",
    features: [
      "Invoice creation and tracking",
      "Payment reminders and follow-ups",
      "Revenue recognition",
      "Customer payment history",
    ],
  },
  "finance/money-out": {
    name: "Money Out",
    description: "Know where every dollar goes. Expenses, bills, and vendor payments tracked automatically.",
    section: "Finance",
    features: [
      "Expense tracking and categorization",
      "Bill management and approvals",
      "Vendor payment scheduling",
      "Receipt capture and matching",
    ],
  },
  "finance/commitments": {
    name: "Commitments",
    description: "See what's promised before it's due. Subscriptions, contracts, and recurring expenses.",
    section: "Finance",
    features: [
      "Recurring expense tracking",
      "Contract management",
      "Subscription monitoring",
      "Future cash flow visibility",
    ],
  },
  "finance/accounts": {
    name: "Accounts",
    description: "Connect all your bank accounts. Real-time balances and automatic transaction sync.",
    section: "Finance",
    features: [
      "Bank account connections",
      "Automatic transaction import",
      "Balance monitoring",
      "Multi-currency support",
    ],
  },

  // ai/* routes (purple)
  "ai/assistant": {
    name: "AI Assistant",
    description: "Your personal business assistant. Ask anything, get answers from your data.",
    section: "AI",
    features: [
      "Natural language questions",
      "Cross-system data access",
      "Action suggestions",
      "Context-aware responses",
    ],
  },
  "ai/agents": {
    name: "AI Agents",
    description: "Custom AI assistants for your team. Agents that understand your business and can take action.",
    section: "AI",
    features: [
      "Build custom agents with specific tools",
      "Connect to your business data",
      "Multi-step task automation",
      "Human-in-the-loop when needed",
    ],
  },
  "ai/knowledge": {
    name: "Knowledge Base",
    description: "Give AI your business context. Everything your team knows, searchable by AI.",
    section: "AI",
    features: [
      "Semantic search across all content",
      "Automatic knowledge extraction",
      "AI-powered Q&A",
      "Version-controlled knowledge",
    ],
  },
}

export default function InactiveSystemPage() {
  const params = useParams()
  const slug = Array.isArray(params.slug) ? params.slug : [params.slug]
  
  // Join the full path for matching (e.g., "system/store", "finance/money-in")
  const fullPath = slug.join("/")
  // Also try just the last segment for simple routes
  const lastSegment = slug[slug.length - 1] || ""
  
  // Try full path first, then last segment
  const info = systemInfo[fullPath] || systemInfo[lastSegment]
  
  if (info) {
    return (
      <DemoActivationCard 
        systemName={info.name}
        description={info.description}
        features={info.features}
        section={info.section}
      />
    )
  }

  // Fallback for truly unknown systems
  const formattedName = formatSystemName(lastSegment)
  return (
    <DemoActivationCard 
      systemName={formattedName}
      description={`Unlock ${formattedName} and run your entire business from one beautiful platform.`}
      features={[
        `Full ${formattedName} functionality`,
        "Everything connected with your existing data",
        "Real-time collaboration with your team",
        "AI-powered assistance built in",
      ]}
      section="default"
    />
  )
}

function formatSystemName(key: string): string {
  return key
    .split("-")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}
