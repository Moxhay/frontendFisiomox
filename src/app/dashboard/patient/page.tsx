'use client';

import { Suspense } from 'react';
import { PatientDashboardContent } from '@/components/dashboard/PatientDashboardContent';
import { PatientDashboardSkeleton } from '@/components/dashboard/PatientDashboardSkeleton';

export default function PatientDashboard() {
  return (
    <Suspense fallback={<PatientDashboardSkeleton />}>
      <PatientDashboardContent />
    </Suspense>
  );
}
