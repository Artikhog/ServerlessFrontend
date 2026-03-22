import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { cn } from '@/lib/utils';

export function Layout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar isCollapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      <main
        className={cn(
          'flex-1 transition-all duration-300',
          'lg:ml-0',
          sidebarCollapsed ? 'lg:pl-8' : 'lg:pl-8'
        )}
      >
        {/* Mobile spacer for header */}
        <div className="h-16 lg:hidden" />
        <div className="p-4 lg:p-8 h-screen overflow-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
