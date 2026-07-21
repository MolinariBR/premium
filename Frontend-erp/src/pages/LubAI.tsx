import {
  useEffect,
  useState,
  useRef,
  type ChangeEvent,
  type CSSProperties,
  type ComponentType,
  type KeyboardEvent,
} from 'react';
import { useHead } from '@unhead/react';
import { Activity, AlertTriangle, ArrowUp, Building2, FileText, Package, Sparkles, Square, TrendingUp } from 'lucide-react';
import type { ChatLLM, ChatStorage, ConversationStarterProps } from '@openuidev/react-ui';
import { useThread } from '@openuidev/react-headless';
import type { Library } from '@openuidev/react-lang';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { getBackendBaseUrl } from '../services/lubai-service';
import '@openuidev/react-ui/styles/index.css';

type AgentInterfaceComponent = ComponentType<Record<string, unknown>> & {
  MobileHeader: ComponentType<Record<string, unknown>>;
  Sidebar: ComponentType<Record<string, unknown>>;
  SidebarHeader: ComponentType<Record<string, unknown>>;
  SidebarContent: ComponentType<Record<string, unknown>>;
  SidebarItem: ComponentType<Record<string, unknown>>;
  SidebarSeparator: ComponentType<Record<string, unknown>>;
  ThreadList: ComponentType<Record<string, unknown>>;
  Composer: ComponentType<Record<string, unknown>>;
};

type OpenUiAgentRuntime = {
  AgentInterface: AgentInterfaceComponent;
  llm: ChatLLM;
  storage: ChatStorage;
  componentLibrary: Library;
};

function CollapseSidebarOnMount() {
  useEffect(() => {
    let attempts = 0;
    let timeoutId: number | undefined;

    const collapse = () => {
      const shell = document.querySelector('.lub-ai-agent-shell');
      const sidebar = shell?.querySelector('.openui-agent-sidebar-container');
      const collapseButton = shell?.querySelector<HTMLButtonElement>('[aria-label="Collapse sidebar"]');

      if (sidebar && !sidebar.classList.contains('openui-agent-sidebar-container--collapsed')) {
        collapseButton?.click();
      }

      attempts += 1;
      const isCollapsed = sidebar?.classList.contains('openui-agent-sidebar-container--collapsed');
      if (!isCollapsed && attempts < 12) {
        timeoutId = window.setTimeout(collapse, 50);
      }
    };

    const frame = window.requestAnimationFrame(collapse);

    return () => {
      window.cancelAnimationFrame(frame);
      if (timeoutId) window.clearTimeout(timeoutId);
    };
  }, []);

  return null;
}

const openUiDarkSurfaceVars = {
  '--openui-background': 'hsl(var(--background))',
  '--openui-foreground': 'hsl(var(--background))',
  '--openui-popover-background': 'hsl(var(--popover))',
  '--openui-sunk-light': 'hsl(var(--secondary))',
  '--openui-sunk': 'hsl(var(--secondary))',
  '--openui-sunk-deep': 'hsl(var(--background))',
  '--openui-elevated-light': 'hsl(var(--secondary))',
  '--openui-elevated': 'hsl(var(--secondary))',
  '--openui-elevated-strong': 'hsl(var(--muted))',
  '--openui-highlight-subtle': 'hsl(var(--secondary))',
  '--openui-highlight': 'hsl(var(--muted))',
  '--openui-highlight-strong': 'hsl(var(--muted-foreground) / 0.22)',
  '--openui-border-default': 'hsl(var(--border))',
  '--openui-border-interactive': 'hsl(var(--input))',
  '--openui-border-interactive-emphasis': 'hsl(var(--ring))',
  '--openui-text-neutral-primary': 'hsl(var(--foreground))',
  '--openui-text-neutral-secondary': 'hsl(var(--muted-foreground))',
  '--openui-text-neutral-tertiary': 'hsl(var(--muted-foreground) / 0.72)',
  '--openui-chat-user-response-bg': 'hsl(var(--primary))',
  '--openui-chat-user-response-text': 'hsl(var(--primary-foreground))',
} as CSSProperties;


const starters: ConversationStarterProps[] = [
  {
    displayText: 'Saúde geral do grupo',
    prompt: 'Como está a saúde geral do grupo? Traga os principais indicadores e alertas.',
    icon: <Activity className="h-4 w-4" />,
  },
  {
    displayText: 'Evolução da receita',
    prompt: 'Me mostre a evolução da receita por unidade e destaque oportunidades.',
    icon: <TrendingUp className="h-4 w-4" />,
  },
  {
    displayText: 'Estoque crítico',
    prompt: 'Quais produtos estão em nível crítico de estoque e qual ação você recomenda?',
    icon: <Package className="h-4 w-4" />,
  },
  {
    displayText: 'Alertas urgentes',
    prompt: 'Quais são os alertas mais urgentes agora?',
    icon: <AlertTriangle className="h-4 w-4" />,
  },
  {
    displayText: 'Unidades Premium Lub',
    prompt: 'Liste as unidades da Premium Lub e resuma a atuação de cada uma.',
    icon: <Building2 className="h-4 w-4" />,
  },
  {
    displayText: 'Relatório executivo',
    prompt: 'Gere um resumo executivo com receita, despesas, caixa, estoque, vendas e próximos passos.',
    icon: <FileText className="h-4 w-4" />,
  },
];

function PersistentComposer({
  starters,
  placeholder = 'Digite sua pergunta para a LUB AI...',
}: {
  starters: ConversationStarterProps[]
  placeholder?: string
}) {
  const processMessage = useThread((s) => s.processMessage)
  const cancelMessage = useThread((s) => s.cancelMessage)
  const isRunning = useThread((s) => s.isRunning)
  const isLoadingMessages = useThread((s) => s.isLoadingMessages)

  const [textContent, setTextContent] = useState('')
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const handleSubmit = () => {
    if (!textContent.trim() || isRunning || isLoadingMessages) return
    processMessage({ role: 'user', content: textContent })
    setTextContent('')
    if (inputRef.current) {
      inputRef.current.style.height = 'auto'
    }
  }

  const handleStarterClick = (prompt: string) => {
    if (isRunning) return
    processMessage({ role: 'user', content: prompt })
  }

  const handleInput = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setTextContent(e.target.value)
    e.target.style.height = 'auto'
    e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="space-y-3 p-3">
      {starters.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {starters.map((starter, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleStarterClick(starter.prompt)}
              disabled={isRunning || isLoadingMessages}
              className="inline-flex items-center gap-1.5 rounded-full border border-border/40 bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground disabled:opacity-40"
            >
              {starter.icon}
              {starter.displayText}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-end gap-2">
        <textarea
          ref={inputRef}
          value={textContent}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          rows={1}
          className="max-h-[120px] min-h-[40px] flex-1 resize-none rounded-xl border border-border/40 bg-background px-4 py-2.5 text-sm outline-none ring-0 transition-colors placeholder:text-muted-foreground focus:border-primary/60"
        />
        <Button
          type="button"
          size="icon"
          onClick={isRunning ? cancelMessage : handleSubmit}
          disabled={!textContent.trim() && !isRunning}
          className="h-10 w-10 shrink-0 rounded-xl transition-opacity disabled:opacity-40"
          aria-label={isRunning ? 'Cancelar' : 'Enviar'}
        >
          {isRunning ? (
            <Square className="h-4 w-4" fill="currentColor" />
          ) : (
            <ArrowUp className="h-4 w-4" />
          )}
        </Button>
      </div>
    </div>
  )
}

export default function LubAI() {
  const backendBaseUrl = getBackendBaseUrl();
  const [runtime, setRuntime] = useState<OpenUiAgentRuntime | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadOpenUiAgent() {
      const {
        AgentInterface,
        fetchLLM,
        openAIAdapter,
        openAIMessageFormat,
        openuiChatLibrary,
        restStorage,
      } = await import('@openuidev/react-ui');

      const llm = fetchLLM({
        url: `${backendBaseUrl}/api/lub-ai/agent`,
        streamAdapter: openAIAdapter(),
        messageFormat: openAIMessageFormat,
        headers: { 'Content-Type': 'application/json' },
      });

      const storage = restStorage({
        baseUrl: `${backendBaseUrl}/api/lub-ai/threads`,
        messageFormat: openAIMessageFormat,
      });

      if (mounted) {
        setRuntime({
          AgentInterface: AgentInterface as AgentInterfaceComponent,
          llm,
          storage,
          componentLibrary: openuiChatLibrary,
        });
      }
    }

    loadOpenUiAgent().catch(console.error);

    return () => {
      mounted = false;
    };
  }, [backendBaseUrl]);

  useHead({ title: 'Lub AI - Frontend Grupo Empresarial' });

  if (!runtime) {
    return (
      <Layout>
        <div className="flex h-[calc(100svh-7.5rem)] min-h-[560px] items-center justify-center rounded-xl border border-border/40 bg-background shadow-sm">
          <div className="flex items-center gap-3 text-sm font-medium text-muted-foreground">
            <Sparkles className="h-5 w-5 text-primary" />
            Carregando LUB AI...
          </div>
        </div>
      </Layout>
    );
  }

  const Agent = runtime.AgentInterface;

  return (
    <Layout>
      <div
        className="lub-ai-agent-shell h-[calc(100svh-7.5rem)] min-h-[560px] overflow-hidden rounded-xl border border-border/40 bg-background shadow-sm"
        style={openUiDarkSurfaceVars}
      >
        <style>
          {`
            .lub-ai-agent-shell .openui-agent-sidebar-container--collapsed .openui-agent-sidebar-header__agent-name {
              display: none !important;
            }

            .lub-ai-agent-shell .openui-agent-sidebar-container--collapsed [aria-label="Expand sidebar"],
            .lub-ai-agent-shell .openui-agent-sidebar-container--collapsed [aria-label="Collapse sidebar"] {
              opacity: 0 !important;
              pointer-events: none !important;
              visibility: hidden !important;
            }

            .lub-ai-agent-shell .openui-agent-container {
              width: 100% !important;
              height: 100% !important;
              min-height: 0 !important;
            }

            .lub-ai-agent-shell .openui-agent-thread-wrapper,
            .lub-ai-agent-shell .openui-agent-thread-container,
            .lub-ai-agent-shell .openui-agent-thread-chat-panel,
            .lub-ai-agent-shell .openui-agent-thread-scroll-container {
              min-height: 0 !important;
            }

            .lub-ai-agent-shell .openui-agent-thread-chat-panel {
              width: 100% !important;
            }

            .lub-ai-agent-shell .openui-agent-thread-scroll-container {
              flex: 1 1 auto !important;
            }

            .lub-ai-agent-shell .openui-agent-composer-slot,
            .lub-ai-agent-shell .openui-agent-thread-composer {
              display: block !important;
              flex-shrink: 0;
            }

            .lub-ai-agent-shell .openui-agent-composer-slot {
              position: sticky;
              bottom: 0;
              z-index: 5;
              background: hsl(var(--background));
              border-top: 1px solid hsl(var(--border) / 0.4);
            }
          `}
        </style>
        <Agent
          llm={runtime.llm}
          storage={runtime.storage}
          componentLibrary={runtime.componentLibrary}
          agentName="LUB AI"
          starters={starters}
          starterVariant="short"
          logoUrl="/assets/brand/premium-lub-symbol-transparent.png"
          scrollVariant="always"
          labels={{
            defaultCategory: 'Artefatos',
            workspaceToggle: 'Relatórios e dashboards',
            tabs: {
              all: 'Tudo',
              artifacts: 'Artefatos',
              apps: 'Apps',
            },
          }}
          theme={{ mode: 'dark' }}
        >
          <CollapseSidebarOnMount />
          <Agent.MobileHeader
            agentName="LUB AI"
            logo={<Sparkles className="h-5 w-5 text-primary" />}
          />
          <Agent.Sidebar>
            <Agent.SidebarHeader
              logo={<Sparkles className="h-5 w-5 text-primary" />}
            />
            <Agent.SidebarContent>
              <Agent.ThreadList />
            </Agent.SidebarContent>
          </Agent.Sidebar>
          <Agent.Composer>
            <PersistentComposer starters={starters} />
          </Agent.Composer>
        </Agent>
      </div>
    </Layout>
  );
}
