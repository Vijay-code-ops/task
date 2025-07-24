"use client";

import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarInset, SidebarTrigger, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarSeparator, SidebarGroup, SidebarGroupLabel, SidebarFooter } from '@/components/ui/sidebar';
import { Logo } from '@/components/icons/logo';
import Dashboard from '@/components/dashboard';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User as UserIcon, LayoutDashboard, Shield, Users, Activity, BarChartHorizontal, Settings, FolderArchive } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';


function UserNav() {
  return (
    <Button variant="ghost" className="relative h-8 w-8 rounded-full">
      <Avatar className="h-8 w-8">
        <AvatarFallback><UserIcon /></AvatarFallback>
      </Avatar>
    </Button>
  );
}


export default function Home() {
  const pathname = usePathname();

  const isProjectsPage = pathname === '/projects';
  const isAdminPage = pathname === '/admin';
  
  let mainContent;
  if (isProjectsPage) {
    mainContent = null;
  } else if (isAdminPage) {
     mainContent = null;
  } else {
    mainContent = <Dashboard />;
  }

  return (
    <SidebarProvider>
        <Sidebar>
          <SidebarHeader className="p-0 border-b">
            <div className="flex items-center justify-between p-3">
              <div className='flex items-center gap-2'>
                <Logo className="w-8 h-8 text-primary" />
                <div className="flex flex-col">
                  <h1 className="text-lg font-semibold group-data-[collapsible=icon]:hidden">OrchestrAI</h1>
                  <p className="text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">Agile Task Automator</p>
                </div>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <Link href="/">
                  <SidebarMenuButton isActive={pathname === '/'}><LayoutDashboard />Dashboard</SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <Link href="/projects">
                  <SidebarMenuButton isActive={pathname === '/projects'}><FolderArchive />Projects</SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <Link href="/">
                  <SidebarMenuButton isActive={pathname === '/team'}><Users />Team Formation</SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <Link href="/active-tasks">
                  <SidebarMenuButton isActive={pathname === '/active-tasks'}><Activity />Active Tasks</SidebarMenuButton>
                </Link>
              </SidebarMenuItem>

              <SidebarSeparator className="my-2" />

              <SidebarGroup>
                <SidebarGroupLabel>Reports</SidebarGroupLabel>
                 <SidebarMenuItem>
                  <Link href="/">
                    <SidebarMenuButton isActive={pathname === '/gantt'}><BarChartHorizontal />Gantt Chart</SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
              </SidebarGroup>

            </SidebarMenu>
          </SidebarContent>
           <SidebarFooter className="p-2 mt-auto border-t">
              <SidebarMenu>
                 <SidebarMenuItem>
                  <Link href="/admin">
                    <SidebarMenuButton isActive={pathname === '/admin'}><Shield/>Admin</SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
                 <SidebarMenuItem>
                  <Link href="/settings">
                    <SidebarMenuButton isActive={pathname === '/settings'}><Settings/>Settings</SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
              </SidebarMenu>
           </SidebarFooter>
        </Sidebar>
        <SidebarInset>
           <div className="p-4 border-b flex items-center justify-between gap-4 lg:hidden">
            <SidebarTrigger />
            <h2 className="text-lg font-semibold">OrchestrAI</h2>
            <UserNav />
          </div>
           <div className="hidden lg:flex items-center justify-between p-4 border-b">
             <h2 className="text-lg font-semibold">Dashboard</h2>
             <UserNav />
           </div>
          {mainContent}
        </SidebarInset>
    </SidebarProvider>
  );
}
