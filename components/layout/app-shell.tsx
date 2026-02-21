'use client';

import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth/provider';
import { AuthGuard } from '@/lib/auth/auth-guard';
import { Sidebar } from '@/components/layout/sidebar';
import { Header } from '@/components/layout/header';

const PUBLIC_ROUTES = ['/login'];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { loading } = useAuth();

  if (PUBLIC_ROUTES.includes(pathname)) {
    return <>{children}</>;
  }

  if (loading) return null;

  return (
    <AuthGuard>
      <div className="relative flex min-h-screen w-full flex-col md:flex-row">
        <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-primary/5 blur-3xl" />
          <div className="absolute top-1/3 -left-20 h-64 w-64 rounded-full bg-primary/3 blur-3xl" />
          <div className="absolute -bottom-20 right-1/4 h-72 w-72 rounded-full bg-primary/4 blur-3xl" />
        </div>

        <aside className="hidden w-[260px] shrink-0 md:block">
          <div className="fixed top-0 left-0 z-40 flex h-screen w-[260px] flex-col border-r border-border/40 bg-sidebar/80 backdrop-blur-xl">
            <Sidebar />
          </div>
        </aside>

        <div className="flex flex-1 flex-col overflow-hidden">
          <Header />
          <main className="relative flex-1 overflow-y-auto overflow-x-hidden">
            <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 md:px-8 lg:px-10 lg:py-8">
              <div className="space-y-6 lg:space-y-8">
                {children}
              </div>
            </div>
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}
