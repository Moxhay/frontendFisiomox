'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Star, Shield, Award, Clock } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

const stats = [
  { value: '500+', label: 'Patients treated' },
  { value: '10+', label: 'Years experience' },
  { value: '4.9', label: 'Google rating', icon: Star },
];

const trustBadges = [
  { icon: Shield, label: 'Licensed professionals' },
  { icon: Award, label: 'Certified techniques' },
  { icon: Clock, label: 'Flexible scheduling' },
];

export function HeroSection() {
  const { user, loading } = useAuth();
  const dashboardPath = user?.role === 'PHYSIO' ? '/dashboard/physio' : '/dashboard/patient';

  const scrollToTeam = () => {
    const element = document.getElementById('team');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="pb-24 pt-16 lg:pb-32 lg:pt-24">
      <div className="mx-auto max-w-6xl px-4">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Expert physiotherapy
              <span className="block text-primary">for your recovery</span>
            </h1>

            <p className="mt-6 text-lg text-muted-foreground">
              Personalized treatment plans from our team of certified specialists. Get back to doing
              what you love with evidence-based care.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              {!loading && !user && (
                <>
                  <Link
                    href="/login"
                    className="rounded-lg bg-primary px-6 py-3 text-base font-medium text-white transition-colors hover:bg-primary-hover"
                  >
                    Book Appointment
                  </Link>
                  <button
                    onClick={scrollToTeam}
                    className="rounded-lg border border-border bg-background px-6 py-3 text-base font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    Meet Our Team
                  </button>
                </>
              )}
              {!loading && user && (
                <Link
                  href={dashboardPath}
                  className="rounded-lg bg-primary px-6 py-3 text-base font-medium text-white transition-colors hover:bg-primary-hover"
                >
                  View My Appointments
                </Link>
              )}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6">
              {trustBadges.map((badge) => (
                <div
                  key={badge.label}
                  className="flex items-center gap-2 text-sm text-muted-foreground"
                >
                  <badge.icon className="h-4 w-4 text-primary" />
                  <span>{badge.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
              <Image
                src="/physiotherapy-hands-massage-v3.png"
                alt="Professional physiotherapy massage treatment"
                fill
                className="rounded-2xl object-cover"
                priority
              />
            </div>

            <div className="absolute -bottom-6 left-4 right-4 rounded-xl border border-border bg-background p-4 shadow-lg sm:left-6 sm:right-6">
              <div className="grid grid-cols-3 divide-x divide-border">
                {stats.map((stat) => (
                  <div key={stat.label} className="px-2 text-center sm:px-4">
                    <div className="flex items-center justify-center gap-1">
                      {stat.icon && <stat.icon className="h-4 w-4 fill-warning text-warning" />}
                      <span className="text-xl font-bold text-foreground sm:text-2xl">
                        {stat.value}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground sm:text-sm">{stat.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
