'use client';

import Link from 'next/link';
import { Users, GraduationCap, Award } from 'lucide-react';

const teamHighlights = [
  {
    icon: Users,
    value: '5+',
    label: 'Specialists',
  },
  {
    icon: GraduationCap,
    value: '50+',
    label: 'Years combined experience',
  },
  {
    icon: Award,
    value: '100%',
    label: 'Licensed & certified',
  },
];

export function TeamSection() {
  return (
    <section id="team" className="py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-4">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="order-2 lg:order-1">
            <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-primary via-primary-hover to-primary">
              <div className="flex h-full items-center justify-center p-8">
                <div className="flex -space-x-4">
                  {[...Array(4)].map((_, i) => (
                    <div
                      key={i}
                      className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white/20 bg-white/10 backdrop-blur-sm sm:h-24 sm:w-24"
                    >
                      <Users className="h-8 w-8 text-white/80 sm:h-10 sm:w-10" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
              Meet our team of
              <span className="block text-primary">dedicated specialists</span>
            </h2>

            <p className="mt-6 text-muted-foreground">
              Our physiotherapists bring together diverse expertise and a shared commitment to your
              recovery. Each specialist is fully licensed and continuously trained in the latest
              evidence-based techniques.
            </p>

            <p className="mt-4 text-muted-foreground">
              From sports injuries to chronic pain management, our team collaborates to provide
              comprehensive care tailored to your unique needs.
            </p>

            <div className="mt-8 grid grid-cols-3 gap-3 sm:gap-4">
              {teamHighlights.map((highlight) => (
                <div
                  key={highlight.label}
                  className="rounded-lg border border-border bg-muted/50 p-3 text-center sm:p-4"
                >
                  <highlight.icon className="mx-auto h-5 w-5 text-primary" />
                  <p className="mt-2 text-xl font-bold text-foreground sm:text-2xl">
                    {highlight.value}
                  </p>
                  <p className="text-[10px] text-muted-foreground sm:text-xs">{highlight.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <Link
                href="/login"
                className="inline-flex rounded-lg bg-primary px-6 py-3 font-medium text-white transition-colors hover:bg-primary-hover"
              >
                Book with our team
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
