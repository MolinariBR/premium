import { NavLink, useLocation } from 'react-router-dom'
import { LayoutDashboard, Building2, BarChart3, Users, Settings, Bell, LifeBuoy, BadgeDollarSign, Receipt, LogOut, Truck, PackageCheck, ShieldCheck, Warehouse, ShoppingCart, ArrowRightLeft, UserRound, ClipboardList, BriefcaseBusiness } from 'lucide-react'
import toast from 'react-hot-toast'

import {
  Sidebar as ShadcnSidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from '@/components/ui/sidebar'

const brandSymbol = '/assets/brand/premium-lub-symbol-transparent.png'

type NavItem = {
  to: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  end?: boolean
}

const navSections: { title: string; links: NavItem[] }[] = [
  {
    title: 'Gestão',
    links: [
      { to: '/unidades', label: 'Unidades', icon: LayoutDashboard },
      { to: '/departamentos', label: 'Departamentos', icon: Building2 },
      { to: '/analytics-engine', label: 'Analytics Engine', icon: BarChart3 },
    ],
  },
  {
    title: 'Operação',
    links: [
      { to: '/vendas', label: 'Vendas', icon: ShoppingCart },
      { to: '/transacoes', label: 'Transações', icon: ArrowRightLeft },
      { to: '/produtos-servicos', label: 'Produtos e Serviços', icon: PackageCheck },
      { to: '/precificacao', label: 'Precificação', icon: BadgeDollarSign },
      { to: '/nfe', label: 'NF-e', icon: Receipt },
      { to: '/inventario', label: 'Inventário', icon: ClipboardList },
      { to: '/estoque', label: 'Estoque', icon: Warehouse },
      { to: '/logistica', label: 'Logística', icon: Truck },
    ],
  },
  {
    title: 'Pessoas',
    links: [
      { to: '/usuarios', label: 'Usuários', icon: Users },
      { to: '/pessoas-mais', label: 'Pessoas+', icon: BriefcaseBusiness },
      { to: '/perfil', label: 'Perfil', icon: UserRound },
    ],
  },
  {
    title: 'Sistema',
    links: [
      { to: '/notificacoes', label: 'Notificações', icon: Bell },
      { to: '/suporte', label: 'Suporte', icon: LifeBuoy },
      { to: '/relatorios', label: 'Relatórios', icon: BarChart3 },
      { to: '/cadastros-auxiliares', label: 'Cadastros Auxiliares', icon: ShieldCheck },
      { to: '/configuracoes', label: 'Configurações', icon: Settings },
    ],
  },
]

function Sidebar() {
  const location = useLocation()
  const { toggleSidebar } = useSidebar()

  const isActive = (to: string, end?: boolean) => {
    if (end) return location.pathname === to
    return location.pathname === to || location.pathname.startsWith(`${to}/`)
  }

  return (
    <ShadcnSidebar collapsible="icon" variant="floating">
      <SidebarHeader className="p-2 pb-1">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip="Lub System"
              onClick={toggleSidebar}
              className="h-11 rounded-lg"
            >
              <div className="flex aspect-square size-8 items-center justify-center overflow-hidden rounded-lg bg-sidebar-primary/10 ring-1 ring-sidebar-border">
                <img
                  src={brandSymbol}
                  alt="Lub System"
                  width={28}
                  height={28}
                  className="h-7 w-7 object-contain"
                />
              </div>
              <div className="grid min-w-0 flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">Lub System</span>
                <span className="truncate text-xs text-sidebar-foreground/70">Grupo Empresarial</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarSeparator />

      <SidebarContent className="gap-1 px-1 py-1 [scrollbar-gutter:stable]">
        {navSections.map((section) => (
          <SidebarGroup key={section.title} className="px-1 py-1">
            <SidebarGroupLabel className="h-6 px-2 text-[10px] font-semibold uppercase tracking-wide text-sidebar-foreground/55">
              {section.title}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                {section.links.map(({ to, label, icon: Icon, end }) => (
                  <SidebarMenuItem key={to}>
                    <SidebarMenuButton
                      asChild
                      tooltip={label}
                      isActive={isActive(to, end)}
                      className="h-9 rounded-lg"
                    >
                      <NavLink to={to} end={end} className="min-w-0">
                        <Icon />
                        <span>{label}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarSeparator />

      <SidebarFooter className="p-2 pt-1">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Sair"
              size="sm"
              className="h-9 rounded-lg"
              type="button"
              onClick={() => toast.error('Saindo do sistema...')}
            >
              <LogOut />
              <span>Sair</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </ShadcnSidebar>
  )
}

export default Sidebar
