import { NavLink, useLocation } from 'react-router-dom'
import { LayoutDashboard, Building2, BarChart3, Users, Settings, Bell, LifeBuoy, TrendingUp, BadgeDollarSign, Receipt, LogOut, Truck, PackageCheck, ShieldCheck, Warehouse, ShoppingCart, ArrowRightLeft } from 'lucide-react'
import toast from 'react-hot-toast'

import {
  Sidebar as ShadcnSidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from '@/components/ui/sidebar'

const links = [
  { to: '/', label: 'Unidades', icon: LayoutDashboard, end: true },
  { to: '/departamentos', label: 'Departamentos', icon: Building2 },
  { to: '/vendas', label: 'Vendas', icon: ShoppingCart },
  { to: '/transacoes', label: 'Transações', icon: ArrowRightLeft },
  { to: '/produtos-servicos', label: 'Produtos e Serviços', icon: PackageCheck },
  { to: '/cadastros-auxiliares', label: 'Cadastros Auxiliares', icon: ShieldCheck },
  { to: '/precificacao', label: 'Precificação', icon: BadgeDollarSign },
  { to: '/nfe', label: 'NF-e', icon: Receipt },
  { to: '/usuarios', label: 'Usuários', icon: Users },
  { to: '/notificacoes', label: 'Notificações', icon: Bell },
  { to: '/suporte', label: 'Suporte', icon: LifeBuoy },
  { to: '/analytics', label: 'Analytics', icon: TrendingUp },
  { to: '/estoque', label: 'Estoque', icon: Warehouse },
  { to: '/logistica', label: 'Logística', icon: Truck },
  { to: '/relatorios', label: 'Relatórios', icon: BarChart3 },
  { to: '/configuracoes', label: 'Configurações', icon: Settings },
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
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip="Premium Lub"
              onClick={toggleSidebar}
              className="h-12"
            >
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-[12px] font-semibold leading-none text-sidebar-primary-foreground">
                PL
              </div>
              <div className="grid min-w-0 flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">Premium Lub</span>
                <span className="truncate text-xs text-sidebar-foreground/70">Grupo Empresarial</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarSeparator />

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {links.map(({ to, label, icon: Icon, end }) => (
                <SidebarMenuItem key={to}>
                  <SidebarMenuButton
                    asChild
                    tooltip={label}
                    isActive={isActive(to, end)}
                    className="h-10"
                  >
                    <NavLink to={to} end={end}>
                      <Icon />
                      <span>{label}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarSeparator />

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Sair"
              size="sm"
              className="h-9"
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
