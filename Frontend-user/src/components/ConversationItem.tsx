import { cn } from '@/lib/utils'
import type { Conversation } from '@/data/chat'
import { Button } from '@/components/ui/button'

function ConversationItem({
  conversation,
  isActive,
  onClick,
}: {
  conversation: Conversation
  isActive: boolean
  onClick: () => void
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      onClick={onClick}
      className={cn(
        'h-auto w-full justify-start gap-3 rounded-xl px-3 py-3 text-left whitespace-normal',
        isActive ? 'bg-accent' : 'hover:bg-accent/50',
      )}
    >
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
        style={{ backgroundColor: conversation.color }}
      >
        {conversation.avatar}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm font-medium">{conversation.name}</p>
          <span className="shrink-0 text-[11px] text-muted-foreground">{conversation.lastTime}</span>
        </div>
        <div className="mt-0.5 flex items-center justify-between gap-2">
          <p className="truncate text-xs text-muted-foreground">{conversation.lastMessage}</p>
          {conversation.unread > 0 && (
            <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-semibold text-primary-foreground">
              {conversation.unread}
            </span>
          )}
        </div>
      </div>
    </Button>
  )
}

export default ConversationItem
