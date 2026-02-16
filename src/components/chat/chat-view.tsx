"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { 
  ChevronDown, 
  ChevronRight, 
  Plus, 
  Search,
  MessageCircle,
  Hash,
  User,
  Send,
  Smile,
  AtSign,
  File,
  X
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { Conversation, Message, ConversationListItem, Mention } from "@/lib/chat/types"
import { demoMessages, getConversationListItems, demoTeamMembers } from "@/lib/chat/demo-data"

// ============================================================================
// Helpers
// ============================================================================

function formatTimestamp(date: string): string {
  const d = new Date(date)
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  
  if (days === 0) {
    return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
  } else if (days === 1) {
    return "Yesterday"
  } else if (days < 7) {
    return d.toLocaleDateString("en-US", { weekday: "short" })
  } else {
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
  }
}

function formatTime(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleTimeString("en-US", { 
    hour: "numeric", 
    minute: "2-digit",
    hour12: true 
  })
}

function formatDateSeparator(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))
  
  if (diffDays === 0) return "Today"
  if (diffDays === 1) return "Yesterday"
  if (diffDays < 7) return date.toLocaleDateString("en-US", { weekday: "long" })
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}

function isSameDay(date1: string, date2: string): boolean {
  const d1 = new Date(date1)
  const d2 = new Date(date2)
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  )
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

// ============================================================================
// Conversation Item Component
// ============================================================================

interface ConversationItemProps {
  item: ConversationListItem
  isSelected?: boolean
  onClick: () => void
}

function ConversationItem({ item, isSelected = false, onClick }: ConversationItemProps) {
  const { conversation, lastMessage, unreadCount } = item
  const kind = conversation.kind
  
  const Icon = kind === "channel" ? Hash : User

  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-3 py-2 text-left transition-colors rounded-lg",
        isSelected 
          ? "bg-blue-50 text-blue-700" 
          : "hover:bg-slate-50 text-slate-700"
      )}
    >
      {/* Icon/Avatar */}
      <div className={cn(
        "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0",
        kind === "channel" 
          ? isSelected ? "bg-blue-100 text-blue-600" : "bg-slate-100 text-slate-500"
          : "bg-slate-200 text-slate-600"
      )}>
        <Icon className="w-4 h-4" />
      </div>
      
      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className={cn("text-sm truncate", unreadCount > 0 ? "font-semibold" : "font-medium")}>
            {conversation.name}
          </span>
          {lastMessage && (
            <span className="text-[10px] text-slate-400 flex-shrink-0">
              {formatTimestamp(lastMessage.createdAt)}
            </span>
          )}
        </div>
        {lastMessage && (
          <p className={cn("text-xs truncate", unreadCount > 0 ? "text-slate-700" : "text-slate-500")}>
            {lastMessage.authorName.split(" ")[0]}: {lastMessage.body.text}
          </p>
        )}
      </div>
      
      {/* Unread badge */}
      {unreadCount > 0 && (
        <span className="w-5 h-5 text-[10px] bg-blue-500 text-white font-medium rounded-full flex items-center justify-center flex-shrink-0">
          {unreadCount > 9 ? "9+" : unreadCount}
        </span>
      )}
    </button>
  )
}

// ============================================================================
// Message Content (with mention pills)
// ============================================================================

interface MessageContentProps {
  text: string
  mentions?: Mention[]
  isOwnMessage: boolean
}

function MessageContent({ text, mentions = [], isOwnMessage }: MessageContentProps) {
  if (!mentions || mentions.length === 0) {
    return <span>{text}</span>
  }

  // Find and replace mentions with styled pills
  const parts: Array<{ type: "text" | "mention"; content: string; mention?: Mention }> = []
  let currentIndex = 0

  const mentionMatches = mentions
    .map(m => {
      const userPattern = `@${m.display}`
      const entityPattern = `#${m.display}`
      let index = text.indexOf(userPattern, currentIndex)
      let pattern = userPattern
      
      if (index === -1) {
        index = text.indexOf(entityPattern, currentIndex)
        pattern = entityPattern
      }
      
      return { mention: m, index, pattern }
    })
    .filter(m => m.index !== -1)
    .sort((a, b) => a.index - b.index)

  for (const match of mentionMatches) {
    if (match.index > currentIndex) {
      parts.push({
        type: "text",
        content: text.slice(currentIndex, match.index)
      })
    }
    
    parts.push({
      type: "mention",
      content: match.pattern,
      mention: match.mention
    })
    
    currentIndex = match.index + match.pattern.length
  }

  if (currentIndex < text.length) {
    parts.push({
      type: "text",
      content: text.slice(currentIndex)
    })
  }

  const getMentionIcon = (type: string) => {
    switch (type) {
      case "user": return AtSign
      case "note": return File
      case "project": return Hash
      default: return Hash
    }
  }

  return (
    <>
      {parts.map((part, i) => (
        part.type === "mention" && part.mention ? (
          <span
            key={i}
            className={cn(
              "inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-xs font-medium",
              isOwnMessage
                ? "bg-white/90 text-blue-600"
                : "bg-blue-100 text-blue-700"
            )}
          >
            {(() => {
              const Icon = getMentionIcon(part.mention.type)
              return <Icon className="w-3 h-3" />
            })()}
            <span>{part.mention.display}</span>
          </span>
        ) : (
          <span key={i}>{part.content}</span>
        )
      ))}
    </>
  )
}

// ============================================================================
// Message Item Component
// ============================================================================

interface MessageItemProps {
  message: Message
  isOwn: boolean
  showAuthor?: boolean
}

function MessageItem({ message, isOwn, showAuthor = true }: MessageItemProps) {
  const memberData = demoTeamMembers.find(m => m.id === message.authorId)
  const avatar = memberData?.avatar || ""

  return (
    <div className={cn(
      "group flex gap-3 px-4 hover:bg-slate-50/50 transition-opacity",
      showAuthor ? "py-1.5" : "py-0.5",
      isOwn ? "flex-row-reverse" : ""
    )}>
      {/* Avatar */}
      {!isOwn && (
        showAuthor ? (
          avatar ? (
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-xl flex-shrink-0">
              {avatar}
            </div>
          ) : (
            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 text-xs font-medium flex-shrink-0">
              {getInitials(message.authorName)}
            </div>
          )
        ) : (
          <div className="w-8 flex-shrink-0" />
        )
      )}
      
      {/* Message Content */}
      <div className={cn("flex flex-col min-w-0 max-w-[70%]", isOwn ? "items-end" : "items-start")}>
        {/* Author & Time */}
        {!isOwn && showAuthor && (
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-xs font-medium text-slate-700">{message.authorName}</span>
            <span className="text-[10px] text-slate-400">{formatTime(message.createdAt)}</span>
          </div>
        )}
        
        {/* Bubble */}
        <div className={cn(
          "relative rounded-2xl px-3.5 py-2 overflow-hidden",
          isOwn 
            ? "bg-blue-500 text-white" 
            : "bg-white border border-slate-200 text-slate-800"
        )}>
          <p className="text-sm whitespace-pre-wrap break-words">
            <MessageContent
              text={message.body.text}
              mentions={message.body.mentions}
              isOwnMessage={isOwn}
            />
          </p>
        </div>
        
        {/* Time for own messages */}
        {isOwn && (
          <div className="flex items-center gap-1 mt-0.5">
            <span className="text-[10px] text-slate-400">{formatTime(message.createdAt)}</span>
          </div>
        )}
        
        {/* Time for grouped messages */}
        {!isOwn && !showAuthor && (
          <div className="mt-0.5">
            <span className="text-[10px] text-slate-400">{formatTime(message.createdAt)}</span>
          </div>
        )}
      </div>
    </div>
  )
}

// ============================================================================
// Message List Component
// ============================================================================

interface MessageListProps {
  messages: Message[]
  currentUserId: string
}

function MessageList({ messages, currentUserId }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null)
  
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "instant" })
  }, [messages.length])

  // Group messages by date
  const groupedMessages: Array<{ date: string; messages: Message[] }> = []
  let currentDate = ""
  
  for (const message of messages) {
    if (!currentDate || !isSameDay(currentDate, message.createdAt)) {
      currentDate = message.createdAt
      groupedMessages.push({ date: message.createdAt, messages: [message] })
    } else {
      groupedMessages[groupedMessages.length - 1].messages.push(message)
    }
  }

  return (
    <div className="flex-1 overflow-y-auto relative">
      {/* Beginning message */}
      <div className="flex justify-center py-3">
        <span className="text-xs text-slate-400">Beginning of conversation</span>
      </div>
      
      {/* Messages grouped by date */}
      {groupedMessages.map((group) => (
        <div key={group.date}>
          {/* Date separator */}
          <div className="flex items-center gap-4 px-4 py-3">
            <div className="flex-1 h-px bg-slate-200" />
            <span className="text-xs text-slate-500 font-medium">
              {formatDateSeparator(group.date)}
            </span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>
          
          {/* Messages for this date */}
          {group.messages.map((message, messageIndex) => {
            const prevMessage = messageIndex > 0 ? group.messages[messageIndex - 1] : null
            const showAuthor = !prevMessage || prevMessage.authorId !== message.authorId
            
            return (
              <MessageItem
                key={message.id}
                message={message}
                isOwn={message.authorId === currentUserId}
                showAuthor={showAuthor}
              />
            )
          })}
        </div>
      ))}
      
      {/* Empty state */}
      {messages.length === 0 && (
        <div className="flex flex-col items-center justify-center h-full text-slate-400 py-12">
          <p className="text-sm">No messages yet</p>
          <p className="text-xs mt-1">Start the conversation!</p>
        </div>
      )}
      
      <div ref={bottomRef} />
    </div>
  )
}

// ============================================================================
// Message Composer Component
// ============================================================================

interface MessageComposerProps {
  conversationName: string
  onSend: (text: string) => void
}

function MessageComposer({ conversationName, onSend }: MessageComposerProps) {
  const [text, setText] = useState("")
  const [showPlusMenu, setShowPlusMenu] = useState(false)
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const plusMenuRef = useRef<HTMLDivElement>(null)
  
  // Popular emojis for quick selection
  const quickEmojis = ["😀", "😂", "❤️", "👍", "🎉", "🔥", "✨", "💯", "👏", "🙌", "😊", "🤔"]
  
  const handleSubmit = () => {
    if (!text.trim()) return
    onSend(text.trim())
    setText("")
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"
    }
  }
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }
  
  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value)
    // Auto-resize
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + "px"
    }
  }
  
  const insertText = (content: string) => {
    setText(prev => prev + content)
    setShowPlusMenu(false)
    setShowEmojiPicker(false)
    textareaRef.current?.focus()
  }
  
  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (plusMenuRef.current && !plusMenuRef.current.contains(e.target as Node)) {
        setShowPlusMenu(false)
        setShowEmojiPicker(false)
      }
    }
    if (showPlusMenu || showEmojiPicker) {
      document.addEventListener("mousedown", handleClickOutside)
      return () => document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [showPlusMenu, showEmojiPicker])

  return (
    <div className="border-t border-slate-200 bg-white p-4">
      <div className="flex items-end gap-1">
        {/* Plus menu button */}
        <div className="relative self-end" ref={plusMenuRef}>
          <button 
            onClick={() => {
              setShowPlusMenu(!showPlusMenu)
              setShowEmojiPicker(false)
            }}
            className="w-[42px] h-[42px] flex items-center justify-center hover:bg-slate-100 rounded-lg transition-colors text-slate-500"
            title="Add content"
          >
            <Plus className="w-5 h-5" />
          </button>
        
          {showPlusMenu && (
            <div className="absolute bottom-full left-0 mb-2 bg-white rounded-lg shadow-lg border border-slate-200 py-1 z-10 min-w-[180px]">
              {/* File option */}
              <button 
                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                onClick={() => insertText("#")}
              >
                <File className="w-4 h-4 text-slate-500" />
                <span>Attach file</span>
              </button>
              
              {/* Mention option */}
              <button 
                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                onClick={() => insertText("@")}
              >
                <AtSign className="w-4 h-4 text-blue-500" />
                <span>Mention someone</span>
              </button>
              
              {/* Reference option */}
              <button 
                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                onClick={() => insertText("#")}
              >
                <Hash className="w-4 h-4 text-emerald-500" />
                <span>Reference</span>
              </button>
              
              {/* Emoticon option */}
              <button 
                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                onClick={() => {
                  setShowPlusMenu(false)
                  setShowEmojiPicker(true)
                }}
              >
                <Smile className="w-4 h-4 text-amber-500" />
                <span>Emoji</span>
              </button>
            </div>
          )}
          
          {/* Emoji Picker */}
          {showEmojiPicker && (
            <div className="absolute bottom-full left-0 mb-2 bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden z-20 w-72">
              {/* Header */}
              <div className="flex items-center justify-between px-3 py-2 border-b border-slate-100 bg-slate-50">
                <div className="flex items-center gap-2">
                  <Smile className="w-4 h-4 text-amber-500" />
                  <span className="text-sm font-medium text-slate-700">Emoji</span>
                </div>
                <button
                  onClick={() => setShowEmojiPicker(false)}
                  className="p-1 hover:bg-slate-200 rounded transition-colors text-slate-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              
              {/* Quick emoji grid */}
              <div className="p-3">
                <p className="text-xs text-slate-500 mb-2">Quick emojis</p>
                <div className="grid grid-cols-6 gap-1">
                  {quickEmojis.map((emoji, i) => (
                    <button
                      key={i}
                      onClick={() => insertText(emoji)}
                      className="w-10 h-10 flex items-center justify-center text-xl hover:bg-slate-100 rounded-lg transition-colors"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* Message input */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            placeholder={`Message ${conversationName}...`}
            rows={1}
            className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            style={{ minHeight: "42px", maxHeight: "120px" }}
          />
        </div>
        
        {/* Send button */}
        <button
          onClick={handleSubmit}
          disabled={!text.trim()}
          className={cn(
            "w-[42px] h-[42px] flex items-center justify-center rounded-lg transition-colors flex-shrink-0 self-end",
            text.trim()
              ? "bg-blue-500 hover:bg-blue-600 text-white"
              : "bg-slate-100 text-slate-400 cursor-not-allowed"
          )}
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  )
}

// ============================================================================
// Main ChatView Component
// ============================================================================

export function ChatView() {
  const [conversationItems] = useState<ConversationListItem[]>(() => getConversationListItems())
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null)
  const [messagesByConversation, setMessagesByConversation] = useState<Record<string, Message[]>>(() => ({ ...demoMessages }))
  
  // Section collapse state
  const [sectionsExpanded, setSectionsExpanded] = useState({
    channels: true,
    dms: true,
  })
  
  const currentUserId = "user-you"
  
  // Group conversations by kind
  const channels = conversationItems.filter(c => c.conversation.kind === "channel")
  const dms = conversationItems.filter(c => c.conversation.kind === "dm" || c.conversation.kind === "group_dm")

  const toggleSection = (section: "channels" | "dms") => {
    setSectionsExpanded(prev => ({ ...prev, [section]: !prev[section] }))
  }
  
  const handleSelectConversation = (conversation: Conversation) => {
    setSelectedConversation(conversation)
  }
  
  const handleSendMessage = useCallback((text: string) => {
    if (!selectedConversation) return
    
    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      conversationId: selectedConversation.id,
      authorId: currentUserId,
      authorName: "You",
      body: { text },
      createdAt: new Date().toISOString(),
    }
    
    setMessagesByConversation(prev => ({
      ...prev,
      [selectedConversation.id]: [...(prev[selectedConversation.id] || []), newMessage]
    }))
  }, [selectedConversation, currentUserId])
  
  const currentMessages = selectedConversation 
    ? messagesByConversation[selectedConversation.id] || []
    : []

  return (
    <div className="flex h-full bg-white">
      {/* Sidebar */}
      <div className="w-72 border-r border-slate-200 flex flex-col">
        {/* Search */}
        <div className="px-4 py-3.5 border-b border-slate-200/80">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search conversations..."
              className="w-full pl-9 pr-4 py-2 text-sm bg-slate-100/80 border-0 rounded-lg placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
          </div>
        </div>
        
        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto p-2">
          {/* Channels Section */}
          <div className="mb-2">
            <div className="w-full flex items-center justify-between px-2 py-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wide hover:text-slate-700">
              <div 
                className="flex items-center gap-1 cursor-pointer flex-1"
                onClick={() => toggleSection("channels")}
              >
                {sectionsExpanded.channels ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                <span>Channels</span>
                {channels.reduce((sum, c) => sum + c.unreadCount, 0) > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 bg-blue-500 text-white text-[10px] rounded-full">
                    {channels.reduce((sum, c) => sum + c.unreadCount, 0)}
                  </span>
                )}
              </div>
              <button className="p-1 hover:bg-slate-200 rounded transition-colors">
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            {sectionsExpanded.channels && (
              <div className="space-y-0.5">
                {channels.map(item => (
                  <ConversationItem
                    key={item.conversation.id}
                    item={item}
                    isSelected={selectedConversation?.id === item.conversation.id}
                    onClick={() => handleSelectConversation(item.conversation)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* DMs Section */}
          <div className="mb-2">
            <div className="w-full flex items-center justify-between px-2 py-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wide hover:text-slate-700">
              <div 
                className="flex items-center gap-1 cursor-pointer flex-1"
                onClick={() => toggleSection("dms")}
              >
                {sectionsExpanded.dms ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                <span>Direct Messages</span>
                {dms.reduce((sum, c) => sum + c.unreadCount, 0) > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 bg-blue-500 text-white text-[10px] rounded-full">
                    {dms.reduce((sum, c) => sum + c.unreadCount, 0)}
                  </span>
                )}
              </div>
              <button className="p-1 hover:bg-slate-200 rounded transition-colors">
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            {sectionsExpanded.dms && (
              <div className="space-y-0.5">
                {dms.map(item => (
                  <ConversationItem
                    key={item.conversation.id}
                    item={item}
                    isSelected={selectedConversation?.id === item.conversation.id}
                    onClick={() => handleSelectConversation(item.conversation)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {selectedConversation ? (
          <>
            {/* Conversation Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <div className={cn(
                  "w-9 h-9 rounded-lg flex items-center justify-center",
                  selectedConversation.kind === "channel"
                    ? "bg-blue-100 text-blue-600"
                    : "bg-slate-200 text-slate-600"
                )}>
                  {selectedConversation.kind === "channel" ? (
                    <Hash className="w-5 h-5" />
                  ) : (
                    <User className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h2 className="font-semibold text-slate-800">{selectedConversation.name}</h2>
                  {selectedConversation.description && (
                    <p className="text-xs text-slate-500">{selectedConversation.description}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Messages */}
            <MessageList
              messages={currentMessages}
              currentUserId={currentUserId}
            />

            {/* Composer */}
            <MessageComposer
              conversationName={selectedConversation.name}
              onSend={handleSendMessage}
            />
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
            <MessageCircle className="w-16 h-16 mb-4 text-slate-300" />
            <h3 className="text-lg font-medium text-slate-600 mb-1">No conversation selected</h3>
            <p className="text-sm">Choose a conversation from the sidebar to start chatting</p>
          </div>
        )}
      </div>
    </div>
  )
}
