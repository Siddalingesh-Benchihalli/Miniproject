
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart2, Users, UserPlus, Shield, Megaphone, LayoutDashboard, Map, Workflow } from 'lucide-react';

import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
  SidebarInset,
} from '@/components/ui/sidebar';

const menuItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/voters', label: 'Voter Management', icon: UserPlus },
  { href: '/admin/elections', label: 'Election Management', icon: BarChart2 },
  { href: '/admin/candidates', label: 'Candidate Management', icon: Users },
  { href: '/admin/regions', label: 'Region Management', icon: Map },
  { href: '/admin/fraud-detection', label: 'Fraud Detection', icon: Shield },
  { href: '/admin/release-results', label: 'Release Results', icon: Megaphone },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          {/* You can add a header here if you want */}
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {menuItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <Link href={item.href}>
                  <SidebarMenuButton
                    isActive={pathname === item.href}
                    tooltip={{ children: item.label }}
                  >
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
            {/* You can add a footer here if you want */}
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex items-center justify-between p-4 border-b">
          <SidebarTrigger />
          {/* You can add more header content here */}
        </header>
        <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
