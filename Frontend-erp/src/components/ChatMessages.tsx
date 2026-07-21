import { useEffect } from 'react'
import { useChat } from '@/contexts/ChatContext'
import { getUser, type Conversation, type Message as ChatMessage } from '@/data/chat'
import { cn } from '@/lib/utils'
import {
  Message,
  MessageAvatar,
  MessageBody,
  MessageBubble,
  MessageHeader,
  MessageLayout,
  MessageMeta,
} from '@/components/ui/message'
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '@/components/ui/message-scroller'

function ChatMessages({ conversation }: { conversation: Conversation }) {
  const { getMessages, markRead } = useChat()
  const messages = getMessages(conversation.id)

  useEffect(() => {
    markRead(conversation.id)
  }, [conversation.id, markRead])

  return (
    <MessageScrollerProvider defaultScrollPosition="end">
      <MessageScroller>
        <MessageScrollerViewport>
          <MessageScrollerContent>
            {messages.map((msg) => (
              <MessageScrollerItem key={msg.id} messageId={msg.id} scrollAnchor={msg.senderId === 'me'}>
                <ChatBubble message={msg} />
              </MessageScrollerItem>
            ))}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton aria-label="Ir para a mensagem mais recente" />
      </MessageScroller>
    </MessageScrollerProvider>
  )
}

function ChatBubble({ message }: { message: ChatMessage }) {
  const isMe = message.senderId === 'me'
  const sender = !isMe && message.senderId !== 'system' ? getUser(message.senderId) : null

  if (message.type === 'system') {
    return (
      <Message align="center" className="my-3">
        <MessageBubble variant="system">{message.content}</MessageBubble>
      </Message>
    )
  }

  return (
    <Message align={isMe ? 'end' : 'start'}>
      <MessageLayout className={cn(isMe && 'justify-end')}>
        {!isMe && (
          <MessageAvatar
            style={{ backgroundColor: sender?.color || '#6366f1' }}
          >
            {sender?.initials || '?'}
          </MessageAvatar>
        )}
        <MessageBody>
          {!isMe && sender && (
            <MessageHeader>{sender.name}</MessageHeader>
          )}
          <MessageBubble variant={isMe ? 'default' : 'secondary'}>{message.content}</MessageBubble>
          <MessageMeta className={cn(isMe && 'text-right')}>
            {message.time}
          </MessageMeta>
        </MessageBody>
      </MessageLayout>
    </Message>
  )
}

export default ChatMessages
