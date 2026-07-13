import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useHead } from '@unhead/react'
import Layout from '@/components/Layout'
import Sidebar from '@/components/Sidebar'
import { ChatProvider, useChat } from '@/contexts/ChatContext'
import { conversations, getConversation, users, type Conversation } from '@/data/chat'
import ChatSidebar from '@/components/ChatSidebar'
import ChatMessages from '@/components/ChatMessages'
import ChatInput from '@/components/ChatInput'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { Button } from '@/components/ui/button'
import { X, MessageCircle, Minus, Maximize2, Minimize2 } from 'lucide-react'

type ChatMode = 'normal' | 'fullscreen' | 'minimized'

function ChatLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-primary/20 blur-[120px]" />
        <div className="absolute top-1/3 -right-40 h-96 w-96 rounded-full bg-violet-600/15 blur-[120px]" />
      </div>

      <Sidebar />

      <SidebarInset className="relative h-screen overflow-hidden bg-transparent px-4">
        <div className="flex flex-1 flex-col overflow-hidden pt-4">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

function ChatInner() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { sendMessage, conversations: convs } = useChat()
  const [mode, setMode] = useState<ChatMode>('normal')
  const [showNewChat, setShowNewChat] = useState(false)

  const conversation = id ? getConversation(id) : undefined
  const totalUnread = convs.reduce((s, c) => s + c.unread, 0)

  useHead({ title: `Chat${conversation ? ` - ${conversation.name}` : ''} - Frontend Grupo Empresarial` })

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [id])

  

  const handleSelect = (convId: string) => {
    setShowNewChat(false)
    navigate(`/chat/${convId}`)
  }

  const handleNewChat = (userId: string) => {
    const user = users.find((u) => u.id === userId)
    if (!user) return
    const existing = conversations.find(
      (c) => c.type === 'direct' && c.participants.includes(userId) && c.participants.includes('me'),
    )
    if (existing) {
      navigate(`/chat/${existing.id}`)
    } else {
      const newConv: Conversation = {
        id: `c-new-${Date.now()}`,
        type: 'direct',
        name: user.name,
        participants: ['me', userId],
        unitId: user.unitId,
        unitName: user.unitName,
        avatar: user.initials,
        color: user.color,
        lastMessage: '',
        lastTime: '',
        unread: 0,
      }
      conversations.push(newConv)
      navigate(`/chat/${newConv.id}`)
    }
    setShowNewChat(false)
  }

  const chatContent = (
    <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-border/40 bg-card/80 shadow-sm">
      <div className="flex items-center justify-between border-b border-border/40 px-4 py-2.5">
        <h2 className="text-sm font-semibold">Mensagens</h2>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setMode(mode === 'fullscreen' ? 'normal' : 'fullscreen')}
            className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground"
            title={mode === 'fullscreen' ? 'Sair da tela cheia' : 'Tela cheia'}
            aria-label={mode === 'fullscreen' ? 'Sair da tela cheia' : 'Tela cheia'}
          >
            {mode === 'fullscreen' ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setMode('minimized')}
            className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground"
            title="Minimizar"
            aria-label="Minimizar"
          >
            <Minus className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => {
              setMode('normal')
              navigate('/chat')
            }}
            className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground"
            title="Fechar"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {showNewChat && (
          <div className="flex w-full flex-col p-4">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold">Nova conversa</h3>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setShowNewChat(false)}
                className="h-8 w-8 rounded-lg text-muted-foreground"
                aria-label="Fechar nova conversa"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="scrollbar-invisible flex-1 space-y-1 overflow-y-auto">
              {users.map((user) => (
                <Button
                  key={user.id}
                  type="button"
                  variant="ghost"
                  onClick={() => handleNewChat(user.id)}
                  className="h-auto w-full justify-start gap-3 rounded-xl px-3 py-2.5 text-left whitespace-normal"
                >
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold text-white"
                    style={{ backgroundColor: user.color }}
                  >
                    {user.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.unitName} · {user.role}</p>
                  </div>
                </Button>
              ))}
            </div>
          </div>
        )}

        {!showNewChat && (
          <>
            <div className={`w-full shrink-0 border-r border-border/40 md:w-80 ${id ? 'hidden md:flex md:flex-col' : 'flex flex-col'}`}>
              <ChatSidebar activeId={id} onSelect={handleSelect} onNewChat={() => setShowNewChat(true)} />
            </div>

            <div className={`flex flex-1 flex-col ${id ? 'flex' : 'hidden md:flex'}`}>
              {conversation ? (
                <>
                  <ChatMessages conversation={conversation} />
                  <ChatInput onSend={(content) => sendMessage(conversation.id, content)} />
                </>
              ) : (
                <div className="flex flex-1 items-center justify-center">
                  <p className="text-sm text-muted-foreground">Selecione uma conversa para começar</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )

  if (mode === 'minimized') {
    return (
      <>
        <Layout>
          <div className="min-h-[200px]" />
        </Layout>
        <Button
          type="button"
          size="icon"
          onClick={() => setMode('normal')}
          className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105"
          aria-label="Abrir chat"
        >
          <MessageCircle className="h-6 w-6" />
          {totalUnread > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 text-[10px] font-bold text-destructive-foreground">
              {totalUnread}
            </span>
          )}
        </Button>
      </>
    )
  }

  if (mode === 'fullscreen') {
    return (
      <div className="fixed inset-0 z-50 bg-background">
        <div className="flex h-full flex-col p-2">
          {chatContent}
        </div>
      </div>
    )
  }

  return (
    <ChatLayout>
      {chatContent}
    </ChatLayout>
  )
}

function Chat() {
  return (
    <ChatProvider initialConversations={conversations}>
      <ChatInner />
    </ChatProvider>
  )
}

export default Chat
