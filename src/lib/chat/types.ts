// Chat types for demo

export interface Mention {
  type: "user" | "note" | "project" | "task" | "contact" | "file"
  id: string
  display: string
}

export interface MessageBody {
  text: string
  mentions?: Mention[]
}

export interface Message {
  id: string
  conversationId: string
  authorId: string
  authorName: string
  authorAvatar?: string
  body: MessageBody
  replyToId?: string
  createdAt: string
  editedAt?: string
}

export interface Conversation {
  id: string
  name: string
  kind: "channel" | "dm" | "group_dm"
  description?: string
  participants: string[]
  createdAt: string
  lastMessageAt?: string
}

export interface ConversationListItem {
  conversation: Conversation
  lastMessage?: Message
  unreadCount: number
}
