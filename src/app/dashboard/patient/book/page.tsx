'use client';

import { Suspense } from 'react';
import { BookingContent } from '@/components/booking/BookingContent';
import { BookingPageSkeleton } from '@/components/booking/BookingPageSkeleton';

export default function BookAppointmentPage() {
  return (
    <Suspense fallback={<BookingPageSkeleton />}>
      <BookingContent />
    </Suspense>
  );
}
