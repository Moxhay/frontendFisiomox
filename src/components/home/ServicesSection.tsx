'use client';

import { Activity, Shield, Hand, HeartPulse, ArrowRight } from 'lucide-react';
import Link from 'next/link';

const services = [
  {
    icon: Activity,
    title: 'Sports Physiotherapy',
    description: 'Injury recovery and prevention for athletes of all levels.',
  },
  {
    icon: Shield,
    title: 'Rehabilitation',
    description: 'Post-surgery recovery and functional rehabilitation.',
  },
  {
    icon: Hand,
    title: 'Manual Therapy',
    description: 'Therapeutic massage, osteopathy, and hands-on techniques.',
  },
  {
    icon: HeartPulse,
    title: 'Chronic Pain',
    description: 'Specialized treatment for back, neck, and joint pain.',
  },
];

export function ServicesSection() {
  return (
    <section id="services" className="bg-muted py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground sm:text-3xl">Our Services</h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            Evidence-based treatments tailored to your specific needs
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service) => (
            <div
              key={service.title}
              className="group rounded-xl border border-border bg-background p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 sm:p-8"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary-light transition-transform duration-300 group-hover:scale-110">
                <service.icon className="h-7 w-7 text-primary" aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-foreground">{service.title}</h3>
              <p className="mt-3 text-muted-foreground">{service.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-lg border border-primary bg-background px-6 py-3 font-medium text-primary transition-colors hover:bg-primary-light"
          >
            View all services
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
