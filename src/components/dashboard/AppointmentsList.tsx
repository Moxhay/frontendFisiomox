'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';
import type { Appointment } from '@/types/appointment';
import type { Pagination } from '@/types/auth';
import { AppointmentCard } from './AppointmentCard';

interface AppointmentsListProps {
  appointments: Appointment[];
  userRole: 'PATIENT' | 'PHYSIO';
  onCancel?: (id: string) => Promise<void>;
  pagination?: Pagination;
  onPageChange?: (page: number) => void;
}

type FilterType = 'all' | 'upcoming' | 'past';

const filterLabels: Record<FilterType, string> = {
  upcoming: 'Upcoming',
  past: 'Past',
  all: 'All',
};

export function AppointmentsList({
  appointments,
  userRole,
  onCancel,
  pagination,
  onPageChange,
}: AppointmentsListProps) {
  const [filter, setFilter] = useState<FilterType>('upcoming');
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const now = new Date();

  const filteredAppointments = appointments.filter((apt) => {
    const aptDate = new Date(apt.dateTime);
    if (filter === 'upcoming') {
      return aptDate > now && apt.status !== 'CANCELLED';
    }
    if (filter === 'past') {
      return aptDate <= now || apt.status === 'CANCELLED';
    }
    return true;
  });

  const sortedAppointments = [...filteredAppointments].sort((a, b) => {
    const dateA = new Date(a.dateTime);
    const dateB = new Date(b.dateTime);
    return filter === 'upcoming'
      ? dateA.getTime() - dateB.getTime()
      : dateB.getTime() - dateA.getTime();
  });

  const handleCancel = async (id: string) => {
    if (!onCancel) return;
    setCancellingId(id);
    try {
      await onCancel(id);
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1 rounded-lg bg-muted p-1">
        {(['upcoming', 'past', 'all'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              filter === f
                ? 'bg-card text-card-foreground shadow-sm'
                : 'text-muted-foreground hover:text-card-foreground'
            }`}
          >
            {filterLabels[f]}
          </button>
        ))}
      </div>

      {sortedAppointments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <CalendarDays className="h-6 w-6 text-muted-foreground" />
          </div>
          <p className="mt-4 text-sm font-medium text-card-foreground">No appointments</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {filter === 'upcoming' && 'Book your first appointment to get started'}
            {filter === 'past' && 'Your past appointments will appear here'}
            {filter === 'all' && 'No appointments found'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
              userRole={userRole}
              onCancel={onCancel ? handleCancel : undefined}
              isCancelling={cancellingId === appointment.id}
            />
          ))}
          {pagination && pagination.totalPages > 1 && onPageChange && (
            <div className="flex items-center justify-between border-t border-border pt-4">
              <button
                onClick={() => onPageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="flex items-center gap-1 rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-muted disabled:opacity-30"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              <span className="text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                onClick={() => onPageChange(pagination.page + 1)}
                disabled={pagination.page >= pagination.totalPages}
                className="flex items-center gap-1 rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-muted disabled:opacity-30"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
