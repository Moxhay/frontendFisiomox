'use client';

import { Calendar, Clock, User } from 'lucide-react';
import type { Appointment } from '@/types/appointment';
import { formatCurrency, formatTime, formatDateShort } from '@/lib/format';

interface AppointmentCardProps {
  appointment: Appointment;
  userRole: 'PATIENT' | 'PHYSIO';
  onCancel?: (id: string) => void;
  isCancelling?: boolean;
}

const statusStyles = {
  PENDING: 'bg-accent-light text-accent',
  CONFIRMED: 'bg-primary-light text-primary',
  CANCELLED: 'bg-muted text-muted-foreground',
};

const statusLabels = {
  PENDING: 'Pending Payment',
  CONFIRMED: 'Confirmed',
  CANCELLED: 'Cancelled',
};

export function AppointmentCard({
  appointment,
  userRole,
  onCancel,
  isCancelling,
}: AppointmentCardProps) {
  const date = new Date(appointment.dateTime);
  const isUpcoming = date > new Date() && appointment.status !== 'CANCELLED';
  const canCancel = isUpcoming && appointment.status === 'CONFIRMED';

  const otherPerson = userRole === 'PATIENT' ? appointment.physio : appointment.patient;
  const priceInEuros = appointment.physio.pricePerSession
    ? formatCurrency(appointment.physio.pricePerSession)
    : null;

  return (
    <div
      className={`rounded-lg border p-4 ${
        appointment.status === 'CANCELLED' ? 'border-border bg-muted/50' : 'border-border bg-card'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyles[appointment.status]}`}
            >
              {statusLabels[appointment.status]}
            </span>
            {priceInEuros && (
              <span className="text-sm font-medium text-card-foreground">{priceInEuros}</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <User className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
            <span className="truncate font-medium text-card-foreground">{otherPerson.name}</span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {formatDateShort(date)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              {formatTime(date)}
            </span>
          </div>

          {appointment.notes && (
            <p className="text-sm italic text-muted-foreground">&quot;{appointment.notes}&quot;</p>
          )}
        </div>

        {canCancel && onCancel && (
          <button
            onClick={() => onCancel(appointment.id)}
            disabled={isCancelling}
            className="flex-shrink-0 rounded-md px-3 py-1.5 text-sm font-medium text-accent hover:bg-accent-light disabled:opacity-50"
          >
            {isCancelling ? 'Cancelling...' : 'Cancel'}
          </button>
        )}
      </div>
    </div>
  );
}
