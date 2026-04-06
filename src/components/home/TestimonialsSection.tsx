'use client';

import { Star, Quote } from 'lucide-react';

const testimonials = [
  {
    id: 1,
    name: 'Maria G.',
    text: 'After my knee injury, I thought I would never run again. In 3 months, I was back competing.',
    rating: 5,
    treatment: 'Sports Physiotherapy',
  },
  {
    id: 2,
    name: 'Carlos M.',
    text: 'Years of back pain from desk work. The manual therapy sessions have been life-changing.',
    rating: 5,
    treatment: 'Manual Therapy',
  },
  {
    id: 3,
    name: 'Ana R.',
    text: 'At 72, physiotherapy gave me my mobility back. I can play with my grandchildren pain-free.',
    rating: 5,
    treatment: 'Rehabilitation',
  },
];

export function TestimonialsSection() {
  return (
    <section id="testimonials" className="bg-muted py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground sm:text-3xl">What Our Patients Say</h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            Real stories of recovery and well-being
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((testimonial) => (
            <div
              key={testimonial.id}
              className="rounded-xl border border-border bg-background p-5 sm:p-6"
            >
              <div className="flex items-start justify-between">
                <Quote className="h-8 w-8 text-primary/20" aria-hidden="true" />
                <span className="rounded-full bg-primary-light px-2 py-1 text-xs font-medium text-primary">
                  {testimonial.treatment}
                </span>
              </div>
              <p className="mt-4 text-muted-foreground">&ldquo;{testimonial.text}&rdquo;</p>
              <div className="mt-6 flex items-center justify-between">
                <p className="font-medium text-foreground">{testimonial.name}</p>
                <div className="flex items-center gap-1">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star
                      key={i}
                      className="h-3 w-3 fill-warning text-warning"
                      aria-hidden="true"
                    />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
