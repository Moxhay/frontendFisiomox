'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

export function Header() {
  const { user, loading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const dashboardPath = user?.role === 'PHYSIO' ? '/dashboard/physio' : '/dashboard/patient';

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-primary shadow-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="flex items-center gap-2">
          <svg viewBox="0 0 24 24" className="h-8 w-8" aria-hidden="true">
            <path
              d="M12 21 C4 15 1 9 6 5 C10 2 12 6 12 8 C12 6 14 2 18 5 C23 9 20 15 12 21Z"
              fill="white"
            />
            <circle cx="12" cy="12" r="2" className="fill-primary" />
          </svg>
          <span className="text-xl font-bold text-white">FisioMox</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <button
            onClick={() => scrollToSection('services')}
            className="text-sm font-medium text-white transition-colors hover:text-white/80"
          >
            Services
          </button>
          <button
            onClick={() => scrollToSection('team')}
            className="text-sm font-medium text-white transition-colors hover:text-white/80"
          >
            Team
          </button>
          <button
            onClick={() => scrollToSection('testimonials')}
            className="text-sm font-medium text-white transition-colors hover:text-white/80"
          >
            Reviews
          </button>
          <button
            onClick={() => scrollToSection('contact')}
            className="text-sm font-medium text-white transition-colors hover:text-white/80"
          >
            Contact
          </button>
        </nav>

        <div className="hidden md:block">
          {loading ? (
            <div className="h-10 w-28 animate-pulse rounded-lg bg-white/20" />
          ) : user ? (
            <Link
              href={dashboardPath}
              className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-white/90"
            >
              My Account
            </Link>
          ) : (
            <Link
              href="/login"
              className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-white/90"
            >
              Book Now
            </Link>
          )}
        </div>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-white/10 md:hidden"
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5 text-white" />
          ) : (
            <Menu className="h-5 w-5 text-white" />
          )}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-white/10 bg-primary px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-2">
            <button
              onClick={() => scrollToSection('services')}
              className="rounded-lg px-4 py-3 text-left font-medium text-white transition-colors hover:bg-white/10"
            >
              Services
            </button>
            <button
              onClick={() => scrollToSection('team')}
              className="rounded-lg px-4 py-3 text-left font-medium text-white transition-colors hover:bg-white/10"
            >
              Team
            </button>
            <button
              onClick={() => scrollToSection('testimonials')}
              className="rounded-lg px-4 py-3 text-left font-medium text-white transition-colors hover:bg-white/10"
            >
              Reviews
            </button>
            <button
              onClick={() => scrollToSection('contact')}
              className="rounded-lg px-4 py-3 text-left font-medium text-white transition-colors hover:bg-white/10"
            >
              Contact
            </button>
            <hr className="my-2 border-white/20" />
            {loading ? (
              <div className="h-12 animate-pulse rounded-lg bg-white/20" />
            ) : user ? (
              <Link
                href={dashboardPath}
                className="rounded-lg bg-white px-4 py-3 text-center font-medium text-primary transition-colors hover:bg-white/90"
                onClick={() => setMobileMenuOpen(false)}
              >
                My Account
              </Link>
            ) : (
              <Link
                href="/login"
                className="rounded-lg bg-white px-4 py-3 text-center font-medium text-primary transition-colors hover:bg-white/90"
                onClick={() => setMobileMenuOpen(false)}
              >
                Book Now
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
