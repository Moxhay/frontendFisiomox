'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) {
      const redirectPath = user.role === 'PHYSIO' ? '/dashboard/physio' : '/dashboard/patient';
      router.replace(redirectPath);
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-primary">
        <div className="text-white/80">Loading...</div>
      </div>
    );
  }

  if (user) {
    return null;
  }

  return (
    <div className="flex min-h-screen flex-col bg-primary relative overflow-hidden">
      <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-white/10" />
      <div className="absolute -bottom-32 -right-32 h-[500px] w-[500px] rounded-full bg-white/5" />
      <div className="absolute top-1/3 right-1/4 h-64 w-64 rounded-full bg-primary-hover/30" />

      <div className="relative z-10 flex justify-center pt-8 pb-4">
        <Link href="/" className="flex items-center gap-3">
          <svg viewBox="0 0 24 24" className="h-10 w-10">
            <path
              d="M12 21 C4 15 1 9 6 5 C10 2 12 6 12 8 C12 6 14 2 18 5 C23 9 20 15 12 21Z"
              fill="white"
            />
            <circle cx="12" cy="12" r="2" fill="#1d4ed8" />
          </svg>
          <span className="text-2xl font-bold text-white">FisioMox</span>
        </Link>
      </div>

      <div className="relative z-10 flex flex-1 items-center justify-center px-4 py-8">
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8">
          {children}
        </div>
      </div>

      <div className="relative z-10 pb-6 text-center">
        <p className="text-sm text-white/60">
          &copy; {new Date().getFullYear()} FisioMox. All rights reserved.
        </p>
      </div>
    </div>
  );
}
