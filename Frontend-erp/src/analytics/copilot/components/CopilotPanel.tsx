import { useCallback, useEffect, useState } from 'react'
import { Bot, Building2, Layers3, Loader2, Send, Sparkles, SquareMousePointer, WandSparkles, X } from 'lucide-react'

import { createMockCopilotAnswer } from '@/analytics/copilot/conversations/mockCopilot'
import { summarizeCopilotContext } from '@/analytics/copilot/context/contextManager'
import { sendCopilotMessage } from '@/analytics/copilot/services/copilot-service'
import type { CopilotAction, CopilotContext, CopilotMessage, CopilotScope } from '@/analytics/copilot/types'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

const scopes: Array<{ value: CopilotScope; label: string; icon: typeof Bot }> = [
  { value: 'dashboard', label: 'Dashboard', icon: Layers3 },
  { value: 'widget', label: 'Widget', icon: SquareMousePointer },
  { value: 'selection', label: 'Seleção', icon: Sparkles },
  { value: 'module', label: 'Módulo', icon: Bot },
  { value: 'company', label: 'Empresa', icon: Building2 },
]

const suggestions: Array<{ label: string; prompt: string; action: CopilotAction }> = [
  { label: 'Analisar', prompt: 'Analise o contexto atual e mostre os pontos mais importantes.', action: 'analyze' },
  { label: 'Explicar', prompt: 'Explique o comportamento deste indicador em linguagem simples.', action: 'explain' },
  { label: 'Comparar', prompt: 'Compare os indicadores selecionados e destaque relações relevantes.', action: 'compare' },
  { label: 'Prever', prompt: 'Projete o cenário provável e sugira uma ação.', action: 'predict' },
]

const assistantToneClass: Record<NonNullable<CopilotMessage['tone']>, string> = {
  default: 'border-border/30 bg-background/55',
  success: 'border-emerald-400/25 bg-emerald-500/10',
  warning: 'border-amber-400/25 bg-amber-500/10',
  danger: 'border-rose-400/25 bg-rose-500/10',
  info: 'border-cyan-400/25 bg-cyan-500/10',
}

interface CopilotPanelProps {
  context: CopilotContext
  scope: CopilotScope
  pendingPrompt?: { prompt: string; action: CopilotAction } | null
  onScopeChange: (scope: CopilotScope) => void
  onClose: () => void
  onPromptConsumed: () => void
}

function CopilotPanel({ context, scope, pendingPrompt, onScopeChange, onClose, onPromptConsumed }: CopilotPanelProps) {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<CopilotMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Abra um widget, selecione indicadores ou escolha um escopo. Eu uso o contexto da tela para responder sem você precisar repetir filtros.',
      createdAt: new Date().toISOString(),
    },
  ])
  const [thinking, setThinking] = useState(false)

  const contextTitle = summarizeCopilotContext(context)

  const submitPrompt = useCallback(async (prompt: string, action: CopilotAction = 'analyze') => {
    const trimmed = prompt.trim()
    if (!trimmed || thinking) return

    const userMessage: CopilotMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      createdAt: new Date().toISOString(),
    }

    const nextMessages = [...messages, userMessage]
    setMessages(nextMessages)
    setInput('')
    setThinking(true)

    try {
      const response = await sendCopilotMessage(trimmed, nextMessages, context, action)
      const answer: CopilotMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        text: response.text,
        tone: response.tone,
        facts: response.facts,
        actions: response.actions,
        usedTools: response.usedTools,
        source: response.source,
        createdAt: new Date().toISOString(),
      }
      setMessages((current) => [...current, answer])
    } catch {
      const answer: CopilotMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        text: `${createMockCopilotAnswer(trimmed, context, action)}\n\nO serviço de IA não respondeu agora; mantive uma leitura local com os dados da tela.`,
        tone: 'warning',
        createdAt: new Date().toISOString(),
      }
      setMessages((current) => [...current, answer])
    } finally {
      setThinking(false)
      onPromptConsumed()
    }
  }, [context, messages, onPromptConsumed, thinking])

  useEffect(() => {
    if (!pendingPrompt || thinking) return
    submitPrompt(pendingPrompt.prompt, pendingPrompt.action)
  }, [pendingPrompt, submitPrompt, thinking])

  return (
    <aside className="sticky top-0 flex h-[calc(100svh-5rem)] min-h-[520px] flex-col overflow-hidden rounded-2xl border border-border/40 bg-card/85 shadow-sm backdrop-blur-xl">
      <div className="flex shrink-0 items-start justify-between gap-3 border-b border-border/40 p-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Bot className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold">Copiloto</h2>
              <p className="truncate text-xs text-muted-foreground">{contextTitle}</p>
            </div>
          </div>
        </div>
        <Button size="icon" variant="ghost" className="h-8 w-8 shrink-0" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="shrink-0 border-b border-border/30 p-3">
        <div className="grid grid-cols-5 gap-1 rounded-xl bg-background/50 p-1">
          {scopes.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              onClick={() => onScopeChange(value)}
              className={cn(
                'flex h-14 flex-col items-center justify-center gap-1 rounded-lg px-1 text-[10px] text-muted-foreground transition-colors hover:bg-accent',
                scope === value && 'bg-primary text-primary-foreground hover:bg-primary',
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
        {messages.map((message) => (
          <div key={message.id} className={cn('flex', message.role === 'user' ? 'justify-end' : 'justify-start')}>
            <div
              className={cn(
                'max-w-[88%] rounded-2xl px-3 py-2 text-sm leading-6',
                message.role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : cn('border text-foreground', assistantToneClass[message.tone ?? 'default']),
              )}
            >
              <p className="whitespace-pre-line">{message.text}</p>

              {message.role === 'assistant' && message.facts?.length ? (
                <div className="mt-3 grid gap-1.5">
                  {message.facts.map((fact) => (
                    <div key={`${message.id}-${fact.label}-${fact.value}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border/30 bg-background/45 px-2.5 py-1.5">
                      <span className="truncate text-[11px] font-medium text-muted-foreground">{fact.label}</span>
                      <span className="max-w-32 truncate text-right text-xs font-semibold text-foreground">{fact.value}</span>
                    </div>
                  ))}
                </div>
              ) : null}

              {message.role === 'assistant' && message.actions?.length ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {message.actions.map((action) => (
                    <button
                      key={`${message.id}-${action.intent}-${action.label}`}
                      type="button"
                      onClick={() => submitPrompt(action.label, 'analyze')}
                      className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary transition-colors hover:border-primary/40 hover:bg-primary/15"
                    >
                      <WandSparkles className="h-3 w-3 shrink-0" />
                      <span className="truncate">{action.label}</span>
                    </button>
                  ))}
                </div>
              ) : null}

            </div>
          </div>
        ))}
        {thinking ? (
          <div className="flex items-center gap-2 rounded-2xl bg-background/55 px-3 py-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Pensando com o contexto atual
          </div>
        ) : null}
      </div>

      <div className="shrink-0 border-t border-border/40 p-3">
        <div className="mb-3 flex justify-center gap-2 overflow-x-auto pb-1">
          {suggestions.map((item) => (
            <Button key={item.label} size="sm" variant="outline" className="h-8 shrink-0 text-xs" onClick={() => submitPrompt(item.prompt, item.action)}>
              {item.label}
            </Button>
          ))}
        </div>
        <div className="relative">
          <Textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            rows={1}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault()
                submitPrompt(input)
              }
            }}
            className="h-10 min-h-10 resize-none overflow-hidden rounded-xl bg-background/60 py-2 pr-12 leading-5"
          />
          <Button size="icon" className="absolute right-1.5 top-1/2 h-7 w-7 -translate-y-1/2 rounded-lg" onClick={() => submitPrompt(input)}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </aside>
  )
}

export default CopilotPanel
