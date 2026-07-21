import { NavLink } from 'react-router-dom'
import { Bell, MessageCircleDashed as MessageCircle, Sparkles, UserRound } from 'lucide-react'

import GlobalSearch from '@/components/search/GlobalSearch'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/chat', label: 'Chat', icon: MessageCircle },
  { to: '/lub-ai', label: 'Lub AI', icon: Sparkles },
]

const topBarActionClass = 'h-9 w-9 rounded-full text-foreground hover:bg-accent hover:text-foreground'

const topBarIconClass = 'h-4 w-4 shrink-0 text-foreground'

const topBarActionSlotClass = 'flex h-9 w-9 items-center justify-center'

const notifications = [
  {
    title: 'Relatório mensal pronto',
    description: 'A visão consolidada das unidades já está disponível.',
    time: 'Agora',
    unread: true,
  },
  {
    title: 'Nova mensagem no chat',
    description: 'O time comercial enviou uma atualização para análise.',
    time: '12 min',
    unread: true,
  },
  {
    title: 'Meta de vendas atualizada',
    description: 'A unidade Centro ajustou o objetivo desta semana.',
    time: '1 h',
    unread: true,
  },
  {
    title: 'Sincronização concluída',
    description: 'Os dados de departamentos foram atualizados com sucesso.',
    time: 'Ontem',
    unread: false,
  },
]

function TopBar() {
  return (
    <div className="mb-4 mt-2">
      <div className="flex min-h-14 flex-col gap-3 rounded-xl border border-border/40 bg-background/95 px-3 py-2 shadow-sm backdrop-blur md:h-16 md:justify-center md:gap-0 md:py-0">
        <div className="flex min-w-0 items-center justify-between gap-2 md:gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-2 md:gap-3">
            <SidebarTrigger className="h-9 w-9 shrink-0 rounded-full" aria-label="Alternar menu" />

            <div className="hidden min-w-0 flex-1 items-center md:flex">
              <GlobalSearch />
            </div>
          </div>

          <TooltipProvider delayDuration={150}>
            <div className="grid h-10 flex-none grid-flow-col auto-cols-[2.25rem] items-center justify-end gap-1 sm:gap-2">
              {navItems.map(({ to, label, icon: Icon, end }) => (
                <div key={to} className={topBarActionSlotClass}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <NavLink
                        to={to}
                        end={end}
                        className={({ isActive }) =>
                          cn(
                            buttonVariants({ variant: 'ghost', size: 'icon' }),
                            topBarActionClass,
                            isActive && 'bg-accent',
                          )
                        }
                        aria-label={label}
                      >
                        <Icon className={topBarIconClass} />
                      </NavLink>
                    </TooltipTrigger>
                    <TooltipContent>{label}</TooltipContent>
                  </Tooltip>
                </div>
              ))}

              <div className={topBarActionSlotClass}>
                <Popover>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <PopoverTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className={cn('relative', topBarActionClass)}
                          aria-label="Notificações"
                        >
                          <Bell className={topBarIconClass} />
                          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-destructive ring-2 ring-background" />
                        </Button>
                      </PopoverTrigger>
                    </TooltipTrigger>
                    <TooltipContent>Notificações</TooltipContent>
                  </Tooltip>

                  <PopoverContent align="end" sideOffset={10} className="w-[min(calc(100vw-2rem),20rem)] overflow-hidden p-0">
                    <div className="flex items-center justify-between gap-3 px-4 py-3">
                      <div>
                        <h2 className="text-sm font-semibold leading-none">Notificações</h2>
                        <p className="mt-1 text-xs text-muted-foreground">3 novas atualizações</p>
                      </div>
                      <Badge variant="secondary" className="shrink-0">
                        3 novas
                      </Badge>
                    </div>

                    <Separator />

                    <ScrollArea className="max-h-80">
                      <div className="py-1">
                        {notifications.map((notification) => (
                          <button
                            key={`${notification.title}-${notification.time}`}
                            type="button"
                            className="flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                          >
                            <span
                              className={cn(
                                'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                                notification.unread ? 'bg-primary' : 'bg-muted',
                              )}
                            />
                            <span className="min-w-0 flex-1">
                              <span className="flex items-center justify-between gap-3">
                                <span className="truncate text-sm font-medium">{notification.title}</span>
                                <span className="shrink-0 text-xs text-muted-foreground">{notification.time}</span>
                              </span>
                              <span className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
                                {notification.description}
                              </span>
                            </span>
                          </button>
                        ))}
                      </div>
                    </ScrollArea>

                    <Separator />

                    <div className="p-2">
                      <Button variant="ghost" size="sm" className="w-full justify-center">
                        Marcar todas como lidas
                      </Button>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>

              <div className={topBarActionSlotClass}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <NavLink
                      to="/perfil"
                      className={({ isActive }) =>
                        cn(
                          buttonVariants({ variant: 'ghost', size: 'icon' }),
                          topBarActionClass,
                          isActive && 'bg-accent',
                        )
                      }
                      aria-label="Perfil"
                    >
                      <UserRound className={topBarIconClass} />
                    </NavLink>
                  </TooltipTrigger>
                  <TooltipContent>Perfil</TooltipContent>
                </Tooltip>
              </div>
            </div>
          </TooltipProvider>
        </div>

        <div className="w-full md:hidden">
          <GlobalSearch className="max-w-none" />
        </div>
      </div>
    </div>
  )
}

export default TopBar
