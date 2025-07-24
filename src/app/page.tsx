import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { Logo } from '@/components/icons/logo';
import Dashboard from '@/components/dashboard';
import { Button } from '@/components/ui/button';
import { PanelLeft } from 'lucide-react';

export default function Home() {
  return (
    <SidebarProvider>
        <Sidebar>
          <SidebarHeader className="p-0 border-b">
            <div className="flex items-center gap-2 p-3">
              <Logo className="w-8 h-8 text-primary" />
              <div className="flex flex-col">
                <h1 className="text-lg font-semibold group-data-[collapsible=icon]:hidden">OrchestrAI</h1>
                <p className="text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">Agile Task Automator</p>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent>
            {/* Navigation items can be added here in the future */}
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          <div className="p-4 border-b flex items-center gap-4 lg:hidden">
            <SidebarTrigger />
            <h2 className="text-lg font-semibold">OrchestrAI Dashboard</h2>
          </div>
          <Dashboard />
        </SidebarInset>
    </SidebarProvider>
  );
}
