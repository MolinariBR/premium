import { type ReactNode } from 'react'
import Sidebar from '@/components/Sidebar'
import TopBar from '@/components/TopBar'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'

function Layout({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider className="h-svh overflow-hidden">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-primary/20 blur-[120px]" />
        <div className="absolute top-1/3 -right-40 h-96 w-96 rounded-full bg-violet-600/15 blur-[120px]" />
      </div>

      <Sidebar />

      <SidebarInset className="relative bg-transparent h-full overflow-hidden">
        <header className="shrink-0 px-4 sm:px-6">
          <TopBar />
        </header>
        <div className="flex-1 overflow-y-auto px-4 pb-8 sm:px-6 min-h-0">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default Layout
