'use client';

import { X, Calendar, Clock, User, FileText, CreditCard } from 'lucide-react';
import type { Appointment } from '@/types/appointment';
import { formatCurrency } from '@/lib/format';

interface AppointmentModalProps {
  appointment: Appointment | null;
  isOpen: boolean;
  onClose: () => void;
  onCancel?: (id: string) => Promise<void>;
  isCancelling?: boolean;
  userRole: 'PATIENT' | 'PHYSIO';
}

const statusColors = {
  PENDING: 'bg-accent-light text-accent',
  CONFIRMED: 'bg-primary-light text-primary',
  CANCELLED: 'bg-muted text-muted-foreground',
};

export function AppointmentModal({
  appointment,
  isOpen,
  onClose,
  onCancel,
  isCancelling,
  userRole,
}: AppointmentModalProps) {
  if (!isOpen || !appointment) return null;

  const date = new Date(appointment.dateTime);
  const isPast = date < new Date();
  const canCancel = appointment.status === 'CONFIRMED' && !isPast && onCancel;

  const handleCancel = async () => {
    if (onCancel) {
      await onCancel(appointment.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />

      <div className="relative z-10 w-full max-w-md rounded-xl bg-card p-6 shadow-xl">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold text-card-foreground">Appointment Details</h2>
            <span
              className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[appointment.status]}`}
            >
              {appointment.status}
            </span>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 space-y-4">
          {/* Date & Time */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-light">
              <Calendar className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Date</p>
              <p className="font-medium text-card-foreground">
                {date.toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-light">
              <Clock className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Time</p>
              <p className="font-medium text-card-foreground">
                {date.toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: false,
                })}
              </p>
            </div>
          </div>

          {/* Patient/Physio */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-light">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">
                {userRole === 'PHYSIO' ? 'Patient' : 'Physiotherapist'}
              </p>
              <p className="font-medium text-card-foreground">
                {userRole === 'PHYSIO' ? appointment.patient.name : appointment.physio.name}
              </p>
              <p className="text-sm text-muted-foreground">
                {userRole === 'PHYSIO' ? appointment.patient.email : appointment.physio.email}
              </p>
            </div>
          </div>

          {appointment.notes && (
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-light">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Notes</p>
                <p className="text-card-foreground">{appointment.notes}</p>
              </div>
            </div>
          )}

          {appointment.payment && (
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-light">
                <CreditCard className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Payment</p>
                <p className="font-medium text-card-foreground">
                  {formatCurrency(appointment.payment.amount)}
                  <span
                    className={`ml-2 text-sm ${
                      appointment.payment.status === 'SUCCEEDED'
                        ? 'text-primary'
                        : appointment.payment.status === 'REFUNDED'
                          ? 'text-accent'
                          : 'text-muted-foreground'
                    }`}
                  >
                    ({appointment.payment.status})
                  </span>
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 rounded-lg border border-border bg-card py-2 text-sm font-medium text-card-foreground hover:bg-muted"
          >
            Close
          </button>
          {canCancel && (
            <button
              onClick={handleCancel}
              disabled={isCancelling}
              className="flex-1 rounded-lg bg-accent py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50"
            >
              {isCancelling ? 'Cancelling...' : 'Cancel Appointment'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
