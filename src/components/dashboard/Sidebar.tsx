'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Calendar,
  DollarSign,
  Clock,
  LogOut,
  ChevronLeft,
  ChevronRight,
  User,
  Plus,
} from 'lucide-react';

interface SidebarProps {
  user: {
    name: string;
    role: string;
  };
  onLogout: () => void;
}

const physioLinks = [
  {
    id: 'schedule',
    label: 'Schedule',
    icon: Calendar,
    href: '/dashboard/physio/schedule',
  },
  {
    id: 'earnings',
    label: 'Earnings',
    icon: DollarSign,
    href: '/dashboard/physio/earnings',
  },
  {
    id: 'pricing-hours',
    label: 'Pricing & Hours',
    icon: Clock,
    href: '/dashboard/physio/pricing-hours',
  },
];

const patientLinks = [
  {
    id: 'appointments',
    label: 'My Appointments',
    icon: Calendar,
    href: '/dashboard/patient',
  },
  {
    id: 'book',
    label: 'Book Appointment',
    icon: Plus,
    href: '/dashboard/patient/book',
  },
];

export function Sidebar({ user, onLogout }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(true);
  const pathname = usePathname();

  const links = user.role === 'PHYSIO' ? physioLinks : patientLinks;

  const isActive = (href: string) => {
    if (href === '/dashboard/patient') {
      return pathname === '/dashboard/patient';
    }
    return pathname.startsWith(href);
  };

  return (
    <aside
      className={`hidden lg:flex flex-col sticky top-0 h-screen bg-gradient-to-b from-primary to-primary-hover border-r border-primary-hover transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-60'
      }`}
    >
      <div className="flex items-center gap-2 px-4 py-4 border-b border-white/20 overflow-hidden">
        <Link href="/" className="flex items-center gap-2">
          <svg viewBox="0 0 24 24" className="h-8 w-8 flex-shrink-0">
            <path
              d="M12 21 C4 15 1 9 6 5 C10 2 12 6 12 8 C12 6 14 2 18 5 C23 9 20 15 12 21Z"
              className="fill-white"
            />
            <circle cx="12" cy="12" r="2" className="fill-primary" />
          </svg>
          <span
            className={`text-lg font-semibold text-white whitespace-nowrap transition-opacity duration-300 ${collapsed ? 'opacity-0' : 'opacity-100'}`}
          >
            FisioMox
          </span>
        </Link>
      </div>

      <nav className="flex-1 px-2 py-4 space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          const active = isActive(link.href);
          return (
            <Link
              key={link.id}
              href={link.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors overflow-hidden ${
                active ? 'bg-white/20 text-white' : 'text-white hover:bg-white/10'
              }`}
              title={collapsed ? link.label : undefined}
            >
              <Icon className="h-5 w-5 flex-shrink-0" />
              <span
                className={`text-sm font-medium whitespace-nowrap transition-opacity duration-300 ${collapsed ? 'opacity-0' : 'opacity-100'}`}
              >
                {link.label}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="px-2 py-2">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center gap-3 px-3 py-2 w-full rounded-md text-white hover:bg-white/10 transition-colors overflow-hidden"
          title={collapsed ? 'Expand' : 'Collapse'}
        >
          <div className="h-5 w-5 flex-shrink-0 relative">
            <ChevronLeft
              className={`h-5 w-5 absolute transition-opacity duration-300 ${collapsed ? 'opacity-0' : 'opacity-100'}`}
            />
            <ChevronRight
              className={`h-5 w-5 absolute transition-opacity duration-300 ${collapsed ? 'opacity-100' : 'opacity-0'}`}
            />
          </div>
          <span
            className={`text-sm font-medium whitespace-nowrap transition-opacity duration-300 ${collapsed ? 'opacity-0' : 'opacity-100'}`}
          >
            Collapse
          </span>
        </button>
      </div>

      <div className="px-2 py-4 border-t border-white/20 space-y-1">
        <div
          className="flex items-center gap-3 px-3 py-2 text-white overflow-hidden"
          title={collapsed ? user.name : undefined}
        >
          <User className="h-5 w-5 flex-shrink-0" />
          <span
            className={`text-sm font-medium whitespace-nowrap transition-opacity duration-300 ${collapsed ? 'opacity-0' : 'opacity-100'}`}
          >
            {user.name}
          </span>
        </div>

        <button
          onClick={onLogout}
          className="flex items-center gap-3 px-3 py-2 w-full rounded-md text-white hover:bg-white/10 transition-colors overflow-hidden"
          title={collapsed ? 'Logout' : undefined}
        >
          <LogOut className="h-5 w-5 flex-shrink-0" />
          <span
            className={`text-sm font-medium whitespace-nowrap transition-opacity duration-300 ${collapsed ? 'opacity-0' : 'opacity-100'}`}
          >
            Logout
          </span>
        </button>
      </div>
    </aside>
  );
}
