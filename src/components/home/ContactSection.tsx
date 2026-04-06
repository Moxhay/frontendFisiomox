'use client';

import Link from 'next/link';
import { MapPin, Phone, Clock, Mail } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

const contactInfo = [
  {
    icon: MapPin,
    label: 'Address',
    value: '123 Example Street',
    subvalue: '28001 Madrid, Spain',
  },
  {
    icon: Phone,
    label: 'Phone',
    value: '+34 912 345 678',
    href: 'tel:+34912345678',
  },
  {
    icon: Mail,
    label: 'Email',
    value: 'contact@fisiomox.com',
    href: 'mailto:contact@fisiomox.com',
  },
  {
    icon: Clock,
    label: 'Hours',
    value: 'Mon - Fri: 9:00 - 20:00',
    subvalue: 'Sat: 9:00 - 14:00',
  },
];

export function ContactSection() {
  const { user, loading } = useAuth();
  const dashboardPath = user?.role === 'PHYSIO' ? '/dashboard/physio' : '/dashboard/patient';

  return (
    <section id="contact" className="py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-12 rounded-2xl bg-primary p-8 text-center lg:p-12">
          <h2 className="text-2xl font-bold text-white lg:text-3xl">
            Ready to start your recovery?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-primary-light">
            Book your first appointment today and take the first step towards feeling better. All
            sessions are 60 minutes of dedicated, one-on-one care.
          </p>
          {!loading && (
            <Link
              href={user ? dashboardPath : '/login'}
              className="mt-6 inline-block rounded-lg bg-white px-8 py-3 font-medium text-primary transition-colors hover:bg-white/90"
            >
              {user ? 'View My Appointments' : 'Book Your Appointment'}
            </Link>
          )}
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <h3 className="text-lg font-bold text-foreground sm:text-xl">Get in Touch</h3>
            <p className="mt-2 text-muted-foreground">
              Questions? We&apos;re here to help. Reach out through any of these channels.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {contactInfo.map((item) => (
                <div
                  key={item.label}
                  className="flex items-start gap-3 rounded-lg border border-border bg-muted/30 p-4"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-light">
                    <item.icon className="h-5 w-5 text-primary" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{item.label}</p>
                    {item.href ? (
                      <a
                        href={item.href}
                        className="font-medium text-foreground hover:text-primary"
                      >
                        {item.value}
                      </a>
                    ) : (
                      <p className="font-medium text-foreground">{item.value}</p>
                    )}
                    {item.subvalue && (
                      <p className="text-sm text-muted-foreground">{item.subvalue}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="h-80 overflow-hidden rounded-xl border border-border lg:h-auto lg:min-h-[320px]">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3037.6233627272!2d-3.7037929!3d40.4167754!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xd42287d7a4c8c87%3A0x1f42e8f1c8c1c1c1!2sPuerta%20del%20Sol%2C%20Madrid!5e0!3m2!1ses!2ses!4v1234567890"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="FisioMox Location"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
