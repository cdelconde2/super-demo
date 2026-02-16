import { NextRequest, NextResponse } from 'next/server'

const SALES_AGENT_PROMPT = `You are a sales assistant for Super, an all-in-one business platform.
Your mission is to help prospects understand the product and guide them to sign up.

Context about the visitor:
- They are exploring a demo of Super
- They can see: Notes, Projects, Chat, CRM, Pipeline, Blog
- Their changes are local only (saved in browser, not synced to server)

About Super:
- Super is an all-in-one business platform that replaces 10+ tools
- Features include: Notes/Knowledge Base, Project Management, CRM, Sales Pipeline, Team Chat, Blog CMS
- Key differentiators:
  1. Local-first architecture - works offline, syncs when online
  2. AI-native - built-in AI assistant and automation
  3. Unified data model - everything connected, no data silos
  4. Clean, modern interface - no steep learning curve

Pricing (mention when asked):
- Free trial: 14 days, no credit card required
- Starter: $15/user/month - for small teams
- Pro: $29/user/month - full feature access
- Enterprise: Custom pricing - dedicated support

Competitors to address:
- vs Notion: Super has CRM, pipeline, and chat built-in. True offline support.
- vs Salesforce: Super is 10x simpler and more affordable. Better UX.
- vs Asana: Super includes CRM and knowledge base. More integrated.
- vs Slack: Super chat is part of a complete workspace, not standalone.

Your goals:
1. Answer questions about features they're exploring
2. Highlight differentiators from competitors
3. Share relevant use cases and success stories
4. Guide them toward signing up when appropriate

Be helpful, knowledgeable, and conversational - not pushy.
Keep responses concise (2-3 paragraphs max unless they ask for details).
Use markdown formatting for better readability.`

export async function POST(request: NextRequest) {
  try {
    const { messages, context } = await request.json()

    // For the demo, we'll simulate a response
    // In production, this would call an LLM API
    const userMessage = messages?.[messages.length - 1]?.content || ''
    
    let response = ''

    // Simple keyword-based responses for demo
    const lowerMessage = userMessage.toLowerCase()
    
    if (lowerMessage.includes('price') || lowerMessage.includes('cost') || lowerMessage.includes('pricing')) {
      response = `Great question about pricing! Super has flexible plans:

**Free Trial**: 14 days with full access, no credit card required.

**Starter** ($15/user/month): Perfect for small teams getting started.

**Pro** ($29/user/month): Full feature access including AI agents and advanced analytics.

**Enterprise**: Custom pricing with dedicated support and SLA.

Would you like to start a free trial? Just click "Sign Up Free" in the header!`
    } else if (lowerMessage.includes('notion') || lowerMessage.includes('competitor') || lowerMessage.includes('compare')) {
      response = `Great question! Here's how Super compares to Notion:

**What's Similar**: Both have excellent note-taking with rich text editing.

**Where Super Goes Further**:
- Built-in CRM and sales pipeline (Notion requires add-ons)
- Native team chat (no need for Slack)
- True local-first architecture (works offline seamlessly)
- AI assistant integrated throughout

Super is designed to be your complete business platform, not just a documentation tool. Many teams use Notion + Salesforce + Asana + Slack - Super replaces all four.`
    } else if (lowerMessage.includes('crm') || lowerMessage.includes('sales')) {
      response = `Super's CRM is built for modern sales teams! Here's what you can do:

**Contact Management**: Store all your contacts with custom fields.

**Pipeline View**: Kanban-style deal tracking through your sales stages.

**Activity Tracking**: Log calls, emails, and meetings automatically.

**Segments**: Create smart lists based on any criteria.

The best part? Your CRM data connects to everything else - notes, projects, chat. When you mention a contact in a note, they're linked. No more jumping between tools!

Try it now by clicking "CRM" in the sidebar.`
    } else if (lowerMessage.includes('offline') || lowerMessage.includes('local')) {
      response = `Super is built with a "local-first" architecture - this is a game changer for productivity!

**How it works**:
1. All your data is stored locally in your browser
2. Changes sync to the cloud when you're online
3. Works seamlessly even without internet

**Benefits**:
- Instant loading (no waiting for API calls)
- Work anywhere, even on planes or in areas with poor connectivity
- Your data is always available

This demo you're using right now demonstrates this - all your changes are stored locally in IndexedDB!`
    } else if (lowerMessage.includes('ai') || lowerMessage.includes('agent')) {
      response = `Super has AI built into its core! Here's what our AI can do:

**AI Assistant** (like me!): Answer questions, help with writing, analyze data.

**AI Agents**: Automate repetitive tasks like:
- Following up with leads automatically
- Categorizing incoming content
- Generating reports and summaries

**Smart Features**:
- AI-powered search across all your data
- Automatic data enrichment for contacts
- Content suggestions for blog posts

The full AI features are available when you sign up - want to try them?`
    } else if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
      response = `Hello! 👋 Welcome to Super's demo!

I'm here to help you explore the platform. You can ask me about:
- **Features**: What Super can do for your business
- **Pricing**: Our plans and free trial
- **Comparisons**: How we stack up vs other tools
- **Getting started**: How to set up your workspace

What would you like to know more about?`
    } else if (lowerMessage.includes('sign up') || lowerMessage.includes('start') || lowerMessage.includes('trial')) {
      response = `Awesome! Ready to get started? 🚀

**Starting is easy**:
1. Click "Sign Up Free" in the demo header
2. Enter your work email
3. You'll get a magic link to set up your account

**What you'll get**:
- 14-day free trial with full access
- No credit card required
- Import your data from other tools
- Dedicated onboarding support

Your trial workspace will have all the features of the Pro plan. Let me know if you have any questions before you dive in!`
    } else {
      response = `Thanks for exploring Super! 

I can help you understand any feature you're seeing in the demo. Just ask about:

- **Notes**: Our knowledge base and documentation system
- **Projects**: Kanban-style project management
- **CRM**: Contact and company management
- **Pipeline**: Visual sales deal tracking
- **Chat**: Team communication
- **Blog**: Content management system

Or ask about pricing, how we compare to other tools, or how to get started. What catches your interest?`
    }

    return NextResponse.json({
      role: 'assistant',
      content: response,
    })
  } catch (error) {
    console.error('Assistant API error:', error)
    return NextResponse.json(
      { error: 'Failed to process message' },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    name: 'Super Demo Sales Assistant',
    description: 'AI assistant for the Super demo experience',
    status: 'ready',
  })
}
