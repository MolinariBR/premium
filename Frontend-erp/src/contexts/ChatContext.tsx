import { createContext, useContext, useReducer, useCallback, type ReactNode } from 'react'
import { getMessages, getUser, type Message, type Conversation, type ChatUser } from '@/data/chat'

interface ChatState {
  conversations: Conversation[]
  messages: Record<string, Message[]>
}

type ChatAction =
  | { type: 'SEND_MESSAGE'; conversationId: string; content: string; senderId: string }
  | { type: 'MARK_READ'; conversationId: string }
  | { type: 'ADD_CONVERSATION'; conversation: Conversation }

function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'SEND_MESSAGE': {
      const msg: Message = {
        id: `m${Date.now()}`,
        conversationId: action.conversationId,
        senderId: action.senderId,
        content: action.content,
        time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        type: 'text',
      }
      return {
        ...state,
        messages: {
          ...state.messages,
          [action.conversationId]: [...(state.messages[action.conversationId] || []), msg],
        },
        conversations: state.conversations.map((c) =>
          c.id === action.conversationId
            ? { ...c, lastMessage: action.content, lastTime: msg.time, unread: 0 }
            : c,
        ),
      }
    }
    case 'MARK_READ':
      return {
        ...state,
        conversations: state.conversations.map((c) =>
          c.id === action.conversationId ? { ...c, unread: 0 } : c,
        ),
      }
    case 'ADD_CONVERSATION':
      return {
        ...state,
        conversations: [action.conversation, ...state.conversations],
        messages: { ...state.messages, [action.conversation.id]: [] },
      }
    default:
      return state
  }
}

interface ChatContextType {
  conversations: Conversation[]
  messages: Record<string, Message[]>
  sendMessage: (conversationId: string, content: string) => void
  markRead: (conversationId: string) => void
  addConversation: (conversation: Conversation) => void
  getMessages: (conversationId: string) => Message[]
  getUser: (id: string) => ChatUser | undefined
}

const ChatContext = createContext<ChatContextType | null>(null)

export function ChatProvider({ children, initialConversations }: { children: ReactNode; initialConversations: Conversation[] }) {
  const initialMessages: Record<string, Message[]> = {}
  for (const c of initialConversations) {
    initialMessages[c.id] = getMessages(c.id)
  }

  const [state, dispatch] = useReducer(chatReducer, {
    conversations: initialConversations,
    messages: initialMessages,
  })

  const sendMessage = useCallback((conversationId: string, content: string) => {
    if (!content.trim()) return
    dispatch({ type: 'SEND_MESSAGE', conversationId, content, senderId: 'me' })
  }, [])

  const markRead = useCallback((conversationId: string) => {
    dispatch({ type: 'MARK_READ', conversationId })
  }, [])

  const addConversation = useCallback((conversation: Conversation) => {
    dispatch({ type: 'ADD_CONVERSATION', conversation })
  }, [])

  return (
    <ChatContext.Provider value={{ conversations: state.conversations, messages: state.messages, sendMessage, markRead, addConversation, getMessages: (id) => state.messages[id] || [], getUser }}>
      {children}
    </ChatContext.Provider>
  )
}

export function useChat() {
  const ctx = useContext(ChatContext)
  if (!ctx) throw new Error('useChat must be used within ChatProvider')
  return ctx
}