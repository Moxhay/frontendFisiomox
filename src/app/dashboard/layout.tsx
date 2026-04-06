'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { Calendar, DollarSign, Clock, Plus } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Sidebar } from '@/components/dashboard/Sidebar';

const physioTabs = [
  { id: 'schedule', label: 'Schedule', icon: Calendar, href: '/dashboard/physio/schedule' },
  { id: 'earnings', label: 'Earnings', icon: DollarSign, href: '/dashboard/physio/earnings' },
  {
    id: 'pricing-hours',
    label: 'Pricing & Hours',
    icon: Clock,
    href: '/dashboard/physio/pricing-hours',
  },
];

const patientTabs = [
  { id: 'appointments', label: 'My Appointments', icon: Calendar, href: '/dashboard/patient' },
  { id: 'book', label: 'Book', icon: Plus, href: '/dashboard/patient/book' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading, logout } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (!loading && user) {
      const expectedPath = user.role === 'PHYSIO' ? '/dashboard/physio' : '/dashboard/patient';
      if (!window.location.pathname.startsWith(expectedPath)) {
        router.replace(expectedPath);
      }
    }
  }, [user, loading, router]);

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  const isTabActive = (href: string) => {
    if (href === '/dashboard/patient') {
      return pathname === '/dashboard/patient';
    }
    return pathname.startsWith(href);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const tabs = user.role === 'PHYSIO' ? physioTabs : patientTabs;

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Header - visible only on small screens */}
      <header className="sticky top-0 z-40 lg:hidden bg-primary">
        <div className="flex items-center justify-between px-4 py-4">
          <Link href="/" className="flex items-center gap-2">
            <svg viewBox="0 0 24 24" className="h-6 w-6">
              <path
                d="M12 21 C4 15 1 9 6 5 C10 2 12 6 12 8 C12 6 14 2 18 5 C23 9 20 15 12 21Z"
                fill="white"
              />
              <circle cx="12" cy="12" r="2" fill="currentColor" className="text-primary" />
            </svg>
            <span className="text-xl font-semibold text-white">FisioMox</span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-sm text-white/90">{user.name}</span>
            <button
              onClick={handleLogout}
              className="rounded-md bg-white/20 px-3 py-1.5 text-sm text-white hover:bg-white/30"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar - visible only on large screens */}
        <Sidebar user={user} onLogout={handleLogout} />

        <div className="flex-1 min-w-0">
          {/* Mobile Tabs - visible only on small screens */}
          <div className="sticky top-[60px] z-30 bg-background lg:hidden border-b border-border px-4">
            <nav className="flex gap-4">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = isTabActive(tab.href);
                return (
                  <Link
                    key={tab.id}
                    href={tab.href}
                    className={`flex items-center gap-2 border-b-2 px-1 py-3 text-sm font-medium transition-colors ${
                      active
                        ? 'border-primary text-primary'
                        : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {tab.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <main className="px-4 py-8 lg:px-8 lg:py-10">{children}</main>
        </div>
      </div>
    </div>
  );
}
