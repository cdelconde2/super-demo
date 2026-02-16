import type { Conversation, Message, ConversationListItem } from "./types"

// Demo team members
export const demoTeamMembers = [
  { id: "user-you", name: "You", avatar: "" },
  { id: "user-einstein", name: "Albert Einstein", avatar: "🧠" },
  { id: "user-tesla", name: "Nikola Tesla", avatar: "⚡" },
  { id: "user-jobs", name: "Steve Jobs", avatar: "🍎" },
  { id: "user-gates", name: "Bill Gates", avatar: "💻" },
  { id: "user-curie", name: "Marie Curie", avatar: "☢️" },
  { id: "user-lovelace", name: "Ada Lovelace", avatar: "🖥️" },
  { id: "user-turing", name: "Alan Turing", avatar: "🔢" },
  { id: "user-hopper", name: "Grace Hopper", avatar: "🐛" },
]

// Demo conversations
export const demoConversations: Conversation[] = [
  {
    id: "channel-general",
    name: "general",
    kind: "channel",
    description: "Company-wide announcements and discussion",
    participants: demoTeamMembers.map(m => m.id),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(),
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: "channel-product",
    name: "product",
    kind: "channel",
    description: "Product ideas and feedback",
    participants: demoTeamMembers.map(m => m.id),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 25).toISOString(),
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
  {
    id: "channel-random",
    name: "random",
    kind: "channel",
    description: "Random fun stuff",
    participants: demoTeamMembers.map(m => m.id),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 20).toISOString(),
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
  {
    id: "dm-einstein-tesla",
    name: "Einstein & Tesla",
    kind: "group_dm",
    participants: ["user-you", "user-einstein", "user-tesla"],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
  },
  {
    id: "dm-jobs-gates",
    name: "Jobs & Gates",
    kind: "group_dm",
    participants: ["user-you", "user-jobs", "user-gates"],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 8).toISOString(),
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
  },
  {
    id: "dm-pioneers",
    name: "Computing Pioneers",
    kind: "group_dm",
    participants: ["user-you", "user-lovelace", "user-turing", "user-hopper"],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
  },
]

// Demo messages by conversation
export const demoMessages: Record<string, Message[]> = {
  "channel-general": [
    {
      id: "msg-gen-1",
      conversationId: "channel-general",
      authorId: "user-jobs",
      authorName: "Steve Jobs",
      body: { text: "Welcome to Super! This is going to change everything about how we work together. 🚀" },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    },
    {
      id: "msg-gen-2",
      conversationId: "channel-general",
      authorId: "user-gates",
      authorName: "Bill Gates",
      body: { text: "I have to admit, this unified platform approach is brilliant. No more switching between 15 different apps." },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 23).toISOString(),
    },
    {
      id: "msg-gen-3",
      conversationId: "channel-general",
      authorId: "user-einstein",
      authorName: "Albert Einstein",
      body: { text: "The simplicity is what impresses me most. Everything is where you expect it to be." },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 22).toISOString(),
    },
    {
      id: "msg-gen-4",
      conversationId: "channel-general",
      authorId: "user-hopper",
      authorName: "Grace Hopper",
      body: { 
        text: "I love how the AI assistant can reference our @notes and #projects seamlessly!", 
        mentions: [
          { type: "note", id: "note-ref", display: "notes" },
          { type: "project", id: "proj-ref", display: "projects" }
        ]
      },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
    },
    {
      id: "msg-gen-5",
      conversationId: "channel-general",
      authorId: "user-turing",
      authorName: "Alan Turing",
      body: { text: "The fact that all our data stays connected is remarkable. I can see the relationships between everything." },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
    },
    {
      id: "msg-gen-6",
      conversationId: "channel-general",
      authorId: "user-curie",
      authorName: "Marie Curie",
      body: { text: "Has anyone tried the pipeline feature? It's perfect for tracking our research partnerships." },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    },
    {
      id: "msg-gen-7",
      conversationId: "channel-general",
      authorId: "user-tesla",
      authorName: "Nikola Tesla",
      body: { text: "The inbox integration is what sold me. All my emails, invoices, everything in one place. Finally!" },
      createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    },
  ],
  
  "channel-product": [
    {
      id: "msg-prod-1",
      conversationId: "channel-product",
      authorId: "user-lovelace",
      authorName: "Ada Lovelace",
      body: { text: "I've been thinking about how we could improve the note-taking experience. What if we added better code blocks?" },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    },
    {
      id: "msg-prod-2",
      conversationId: "channel-product",
      authorId: "user-turing",
      authorName: "Alan Turing",
      body: { text: "Great idea! Syntax highlighting would make technical documentation so much better." },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 47).toISOString(),
    },
    {
      id: "msg-prod-3",
      conversationId: "channel-product",
      authorId: "user-jobs",
      authorName: "Steve Jobs",
      body: { text: "Remember, every feature needs to be beautiful AND functional. Let's not compromise on design." },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 40).toISOString(),
    },
    {
      id: "msg-prod-4",
      conversationId: "channel-product",
      authorId: "user-hopper",
      authorName: "Grace Hopper",
      body: { text: "I created a task for this in the #Public Roadmap project. It's marked as 'In Progress'!", mentions: [{ type: "project", id: "roadmap", display: "Public Roadmap" }] },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    },
  ],
  
  "channel-random": [
    {
      id: "msg-rand-1",
      conversationId: "channel-random",
      authorId: "user-einstein",
      authorName: "Albert Einstein",
      body: { text: "Did you know that time moves slower near massive objects? Just like when you're waiting for a slow app to load. 😄" },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    },
    {
      id: "msg-rand-2",
      conversationId: "channel-random",
      authorId: "user-tesla",
      authorName: "Nikola Tesla",
      body: { text: "I still think wireless everything is the future. Who needs cables?" },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
    },
    {
      id: "msg-rand-3",
      conversationId: "channel-random",
      authorId: "user-gates",
      authorName: "Bill Gates",
      body: { text: "Fun fact: The first Super prototype was built in 48 hours. Now look at it!" },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 10).toISOString(),
    },
    {
      id: "msg-rand-4",
      conversationId: "channel-random",
      authorId: "user-curie",
      authorName: "Marie Curie",
      body: { text: "Anyone want to grab virtual coffee? ☕ I need a break from analyzing data." },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    },
  ],
  
  "dm-einstein-tesla": [
    {
      id: "msg-et-1",
      conversationId: "dm-einstein-tesla",
      authorId: "user-einstein",
      authorName: "Albert Einstein",
      body: { text: "Nikola, have you seen the latest quantum computing results? Fascinating stuff!" },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    },
    {
      id: "msg-et-2",
      conversationId: "dm-einstein-tesla",
      authorId: "user-tesla",
      authorName: "Nikola Tesla",
      body: { text: "Yes! The entanglement experiments are incredible. This could revolutionize computing." },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2 + 1000 * 60 * 5).toISOString(),
    },
    {
      id: "msg-et-3",
      conversationId: "dm-einstein-tesla",
      authorId: "user-einstein",
      authorName: "Albert Einstein",
      body: { text: "I've added some notes about it. Take a look at #Quantum Research when you have time.", mentions: [{ type: "note", id: "quantum", display: "Quantum Research" }] },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    },
    {
      id: "msg-et-4",
      conversationId: "dm-einstein-tesla",
      authorId: "user-tesla",
      authorName: "Nikola Tesla",
      body: { text: "Perfect! I'll review it today. By the way, the wireless power transmission project is making great progress." },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    },
    {
      id: "msg-et-5",
      conversationId: "dm-einstein-tesla",
      authorId: "user-einstein",
      authorName: "Albert Einstein",
      body: { text: "Excellent! Can you share the latest specs? I want to see if we can improve the efficiency." },
      createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    },
  ],
  
  "dm-jobs-gates": [
    {
      id: "msg-jg-1",
      conversationId: "dm-jobs-gates",
      authorId: "user-jobs",
      authorName: "Steve Jobs",
      body: { text: "Bill, I have to admit - Super is exactly what we both envisioned software should be." },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    },
    {
      id: "msg-jg-2",
      conversationId: "dm-jobs-gates",
      authorId: "user-gates",
      authorName: "Bill Gates",
      body: { text: "Steve! Coming from you, that's high praise. The attention to detail is remarkable." },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 47).toISOString(),
    },
    {
      id: "msg-jg-3",
      conversationId: "dm-jobs-gates",
      authorId: "user-jobs",
      authorName: "Steve Jobs",
      body: { text: "Design and functionality working together perfectly. That's what it's all about." },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    },
    {
      id: "msg-jg-4",
      conversationId: "dm-jobs-gates",
      authorId: "user-gates",
      authorName: "Bill Gates",
      body: { text: "The AI integration is what impresses me most. It's not gimmicky - it actually helps you work." },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
    },
  ],
  
  "dm-pioneers": [
    {
      id: "msg-pio-1",
      conversationId: "dm-pioneers",
      authorId: "user-lovelace",
      authorName: "Ada Lovelace",
      body: { text: "Team, I wanted to discuss the future of computing. Where do we see things going?" },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    },
    {
      id: "msg-pio-2",
      conversationId: "dm-pioneers",
      authorId: "user-turing",
      authorName: "Alan Turing",
      body: { text: "I believe machine intelligence will become indistinguishable from human intelligence. It's only a matter of time." },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 71).toISOString(),
    },
    {
      id: "msg-pio-3",
      conversationId: "dm-pioneers",
      authorId: "user-hopper",
      authorName: "Grace Hopper",
      body: { text: "The key is making computers accessible to everyone, not just specialists. Natural language interfaces are the future!" },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 70).toISOString(),
    },
    {
      id: "msg-pio-4",
      conversationId: "dm-pioneers",
      authorId: "user-lovelace",
      authorName: "Ada Lovelace",
      body: { text: "Exactly! And tools like Super are making that vision a reality. Anyone can use it." },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    },
    {
      id: "msg-pio-5",
      conversationId: "dm-pioneers",
      authorId: "user-turing",
      authorName: "Alan Turing",
      body: { text: "I've been using the AI assistant extensively. It's like having a colleague who remembers everything." },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    },
  ],
}

// Helper to build conversation list items
export function getConversationListItems(): ConversationListItem[] {
  return demoConversations.map(conversation => {
    const messages = demoMessages[conversation.id] || []
    const lastMessage = messages.length > 0 ? messages[messages.length - 1] : undefined
    
    return {
      conversation,
      lastMessage,
      unreadCount: Math.random() > 0.6 ? Math.floor(Math.random() * 5) + 1 : 0,
    }
  }).sort((a, b) => {
    const aTime = a.conversation.lastMessageAt ? new Date(a.conversation.lastMessageAt).getTime() : 0
    const bTime = b.conversation.lastMessageAt ? new Date(b.conversation.lastMessageAt).getTime() : 0
    return bTime - aTime
  })
}
