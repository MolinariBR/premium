import { getConversationsByUnit } from '@/data/chat'
import ConversationItem from '@/components/ConversationItem'
import { Button } from '@/components/ui/button'

function ChatSidebar({
  activeId,
  onSelect,
  onNewChat,
}: {
  activeId?: string
  onSelect: (id: string) => void
  onNewChat: () => void
}) {
  const grouped = getConversationsByUnit()

  const unitKeys = Object.keys(grouped)

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border/40 px-4 py-3">
        <h2 className="text-sm font-semibold">Mensagens</h2>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onNewChat}
          className="h-8 gap-1.5 rounded-lg px-3 text-xs text-muted-foreground hover:text-foreground"
        >
          + Novo
        </Button>
      </div>

      <div className="scrollbar-invisible flex-1 overflow-y-auto p-2">
        {unitKeys.map((unitName) => {
          const convs = grouped[unitName]
          return (
            <div key={unitName} className="mb-3">
              <p className="mb-1 px-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                {unitName}
              </p>
              {convs.map((c) => (
                <ConversationItem
                  key={c.id}
                  conversation={c}
                  isActive={c.id === activeId}
                  onClick={() => onSelect(c.id)}
                />
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default ChatSidebar
