import { useState, useRef, useCallback } from 'react'
import { Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

function ChatInput({ onSend }: { onSend: (content: string) => void }) {
  const [value, setValue] = useState('')
  const ref = useRef<HTMLTextAreaElement>(null)

  const handleSend = useCallback(() => {
    if (!value.trim()) return
    onSend(value.trim())
    setValue('')
    if (ref.current) {
      ref.current.style.height = 'auto'
    }
  }, [value, onSend])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value)
    e.target.style.height = 'auto'
    e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`
  }

  return (
    <div className="flex items-end gap-2 border-t border-border/40 bg-card/80 p-3">
      <Textarea
        ref={ref}
        value={value}
        onChange={handleInput}
        onKeyDown={handleKeyDown}
        placeholder="Digite sua mensagem..."
        rows={1}
        className="max-h-[120px] min-h-[40px] flex-1 resize-none rounded-xl border border-border/40 bg-background px-4 py-2.5 text-sm outline-none ring-0 transition-colors placeholder:text-muted-foreground focus:border-primary/60"
      />
      <Button
        type="button"
        size="icon"
        onClick={handleSend}
        disabled={!value.trim()}
        className="h-10 w-10 shrink-0 rounded-xl transition-opacity disabled:opacity-40"
        aria-label="Enviar mensagem"
      >
        <Send className="h-4 w-4" />
      </Button>
    </div>
  )
}

export default ChatInput
