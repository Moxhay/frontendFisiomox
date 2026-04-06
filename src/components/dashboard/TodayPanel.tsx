'use client';

import { Calendar, Clock, User } from 'lucide-react';
import type { Appointment } from '@/types/appointment';
import { formatCurrency } from '@/lib/format';

interface TodayPanelProps {
  appointments: Appointment[];
  onSelectAppointment: (appointment: Appointment) => void;
}

export function TodayPanel({ appointments, onSelectAppointment }: TodayPanelProps) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const todayAppointments = appointments
    .filter((apt) => {
      const aptDate = new Date(apt.dateTime);
      return aptDate >= today && aptDate < tomorrow && apt.status !== 'CANCELLED';
    })
    .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());

  const confirmedToday = todayAppointments.filter((apt) => apt.status === 'CONFIRMED');
  const pendingToday = todayAppointments.filter((apt) => apt.status === 'PENDING');

  const todayEarnings = confirmedToday
    .filter((apt) => apt.payment?.status === 'SUCCEEDED')
    .reduce((sum, apt) => sum + (apt.payment?.amount || 0), 0);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  };

  const currentHour = now.getHours();

  const getAppointmentStatus = (apt: Appointment) => {
    const aptHour = new Date(apt.dateTime).getHours();
    if (aptHour < currentHour) return 'past';
    if (aptHour === currentHour) return 'current';
    return 'upcoming';
  };

  return (
    <div className="rounded-lg border border-border bg-card p-4 flex flex-col h-full">
      <div className="flex items-center gap-2 mb-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-light">
          <Calendar className="h-4 w-4 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold text-card-foreground">Today</h3>
          <p className="text-xs text-muted-foreground">
            {now.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 min-h-0">
        {todayAppointments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-3">
              <Calendar className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">No appointments today</p>
            <p className="text-xs text-muted-foreground mt-1">Enjoy your free day!</p>
          </div>
        ) : (
          todayAppointments.map((apt) => {
            const status = getAppointmentStatus(apt);
            const aptDate = new Date(apt.dateTime);

            return (
              <button
                key={apt.id}
                onClick={() => onSelectAppointment(apt)}
                className={`w-full rounded-lg border p-3 text-left transition-all hover:shadow-md ${
                  status === 'current'
                    ? 'border-primary bg-primary-light/50'
                    : status === 'past'
                      ? 'border-border bg-muted/50 opacity-60'
                      : 'border-border bg-card hover:border-primary/50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-md ${
                        status === 'current'
                          ? 'bg-primary text-white'
                          : status === 'past'
                            ? 'bg-muted text-muted-foreground'
                            : 'bg-primary-light text-primary'
                      }`}
                    >
                      <Clock className="h-4 w-4" />
                    </div>
                    <div>
                      <p
                        className={`text-sm font-semibold ${
                          status === 'past' ? 'text-muted-foreground' : 'text-card-foreground'
                        }`}
                      >
                        {formatTime(aptDate)}
                      </p>
                      {status === 'current' && (
                        <span className="text-[10px] font-medium text-primary">NOW</span>
                      )}
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                      apt.status === 'CONFIRMED'
                        ? 'bg-primary-light text-primary'
                        : 'bg-accent-light text-accent'
                    }`}
                  >
                    {apt.status === 'CONFIRMED' ? '✓' : '$'}
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-1.5">
                  <User className="h-3 w-3 text-muted-foreground" />
                  <p
                    className={`text-sm truncate ${
                      status === 'past' ? 'text-muted-foreground' : 'text-card-foreground'
                    }`}
                  >
                    {apt.patient.name}
                  </p>
                </div>
              </button>
            );
          })
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-border">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-muted p-3 text-center">
            <p className="text-lg font-bold text-card-foreground">{confirmedToday.length}</p>
            <p className="text-[10px] text-muted-foreground">Confirmed</p>
          </div>
          <div className="rounded-lg bg-muted p-3 text-center">
            <p className="text-lg font-bold text-primary">{formatCurrency(todayEarnings)}</p>
            <p className="text-[10px] text-muted-foreground">Earnings</p>
          </div>
        </div>
        {pendingToday.length > 0 && (
          <p className="text-xs text-accent text-center mt-2">
            {pendingToday.length} pending payment{pendingToday.length > 1 ? 's' : ''}
          </p>
        )}
      </div>
    </div>
  );
}
