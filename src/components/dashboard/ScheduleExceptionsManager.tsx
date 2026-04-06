'use client';

import { useState } from 'react';
import { Calendar, Plus, Trash2, Sun, Moon } from 'lucide-react';
import type { ConflictingAppointment } from '@/types/appointment';
import {
  useScheduleExceptions,
  useCreateScheduleException,
  useDeleteScheduleException,
} from '@/hooks/useScheduleExceptions';

export function ScheduleExceptionsManager() {
  const { data: exceptions = [], isLoading } = useScheduleExceptions();
  const createMutation = useCreateScheduleException();
  const deleteMutation = useDeleteScheduleException();

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const [date, setDate] = useState('');
  const [isWorkingDay, setIsWorkingDay] = useState(false);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');

  const [showConflictModal, setShowConflictModal] = useState(false);
  const [conflictingAppointments, setConflictingAppointments] = useState<ConflictingAppointment[]>(
    []
  );

  const handleAdd = async (confirmCancellation = false) => {
    if (!date) {
      setError('Please select a date');
      return;
    }

    if (isWorkingDay && startTime >= endTime) {
      setError('End time must be after start time');
      return;
    }

    setError(null);

    try {
      await createMutation.mutateAsync({
        date,
        isWorkingDay,
        startTime: isWorkingDay ? startTime : undefined,
        endTime: isWorkingDay ? endTime : undefined,
        confirmCancellation,
      });
      setSuccess(true);
      setIsAdding(false);
      setDate('');
      setIsWorkingDay(false);
      setShowConflictModal(false);
      setConflictingAppointments([]);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      const error = err as Error & {
        errorCode?: number;
        details?: { conflictingAppointments?: ConflictingAppointment[] };
      };
      if (error.errorCode === 409 && error.details?.conflictingAppointments) {
        setConflictingAppointments(error.details.conflictingAppointments);
        setShowConflictModal(true);
      } else {
        setError(error.message || 'Failed to add exception');
      }
    }
  };

  const handleConfirmCancellation = () => {
    handleAdd(true);
  };

  const handleCancelConflict = () => {
    setShowConflictModal(false);
    setConflictingAppointments([]);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
    } catch {
      setError('Failed to delete exception');
    }
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const today = new Date().toISOString().split('T')[0];
  const upcomingExceptions = exceptions
    .filter((e) => e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  const pastExceptions = exceptions
    .filter((e) => e.date < today)
    .sort((a, b) => b.date.localeCompare(a.date));

  if (isLoading) {
    return (
      <div className="rounded-lg border border-border bg-card p-6">
        <p className="text-muted-foreground">Loading exceptions...</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-card p-4 2xl:p-6">
      <div className="mb-4 flex items-center justify-between 2xl:mb-6">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-muted-foreground 2xl:h-6 2xl:w-6" />
          <h2 className="text-lg font-semibold text-card-foreground 2xl:text-xl">
            Schedule Exceptions
          </h2>
        </div>
        {!isAdding && (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-1 rounded-md bg-muted px-3 py-1.5 text-sm font-medium text-card-foreground hover:bg-muted/80"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        )}
      </div>

      <p className="mb-4 text-sm text-muted-foreground">
        Mark specific dates as days off or set special working hours.
      </p>

      {error && (
        <div className="mb-4 rounded-md bg-accent-light p-3 text-sm text-accent">{error}</div>
      )}

      {success && (
        <div className="mb-4 rounded-md bg-primary-light p-3 text-sm text-primary">
          Exception added successfully
        </div>
      )}

      {isAdding && (
        <div className="mb-4 rounded-lg border border-border bg-muted p-4">
          <h3 className="mb-3 font-medium text-card-foreground">Add Exception</h3>
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-sm text-muted-foreground">Date</label>
              <input
                type="date"
                value={date}
                min={today}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-muted-foreground">Type</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsWorkingDay(false)}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    !isWorkingDay
                      ? 'bg-accent-light text-accent ring-2 ring-accent'
                      : 'bg-background text-muted-foreground hover:bg-muted'
                  }`}
                >
                  <Moon className="h-4 w-4" />
                  Day Off
                </button>
                <button
                  type="button"
                  onClick={() => setIsWorkingDay(true)}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    isWorkingDay
                      ? 'bg-primary-light text-primary ring-2 ring-primary'
                      : 'bg-background text-muted-foreground hover:bg-muted'
                  }`}
                >
                  <Sun className="h-4 w-4" />
                  Special Hours
                </button>
              </div>
            </div>

            {isWorkingDay && (
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <label className="mb-1 block text-sm text-muted-foreground">Start</label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="flex-1">
                  <label className="mb-1 block text-sm text-muted-foreground">End</label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsAdding(false);
                  setError(null);
                }}
                className="rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-background"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleAdd()}
                disabled={createMutation.isPending}
                className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50"
              >
                {createMutation.isPending ? 'Adding...' : 'Add Exception'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {upcomingExceptions.length > 0 && (
          <div>
            <h3 className="mb-2 text-sm font-medium text-muted-foreground">Upcoming</h3>
            <ul className="space-y-2">
              {upcomingExceptions.map((exception) => (
                <li
                  key={exception.id}
                  className="flex items-center justify-between rounded-md bg-muted px-3 py-2"
                >
                  <div className="flex items-center gap-3">
                    {exception.isWorkingDay ? (
                      <Sun className="h-4 w-4 text-primary" />
                    ) : (
                      <Moon className="h-4 w-4 text-accent" />
                    )}
                    <div>
                      <p className="text-sm font-medium text-card-foreground">
                        {formatDate(exception.date)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {exception.isWorkingDay
                          ? `Special hours: ${exception.startTime} - ${exception.endTime}`
                          : 'Day off'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(exception.id)}
                    disabled={deleteMutation.isPending}
                    className="rounded p-1 text-muted-foreground hover:bg-background hover:text-accent disabled:opacity-50"
                    aria-label="Delete exception"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {pastExceptions.length > 0 && (
          <div>
            <h3 className="mb-2 text-sm font-medium text-muted-foreground">Past</h3>
            <ul className="space-y-2">
              {pastExceptions.slice(0, 5).map((exception) => (
                <li
                  key={exception.id}
                  className="flex items-center justify-between rounded-md bg-muted px-3 py-2 opacity-60"
                >
                  <div className="flex items-center gap-3">
                    {exception.isWorkingDay ? (
                      <Sun className="h-4 w-4 text-primary" />
                    ) : (
                      <Moon className="h-4 w-4 text-accent" />
                    )}
                    <div>
                      <p className="text-sm font-medium text-card-foreground">
                        {formatDate(exception.date)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {exception.isWorkingDay
                          ? `Special hours: ${exception.startTime} - ${exception.endTime}`
                          : 'Day off'}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {exceptions.length === 0 && !isAdding && (
          <p className="py-4 text-center text-sm text-muted-foreground">
            No exceptions configured. Add days off or special working hours.
          </p>
        )}
      </div>

      {showConflictModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="mx-4 w-full max-w-md rounded-lg border border-border bg-card p-6 shadow-xl">
            <h3 className="mb-2 text-lg font-semibold text-card-foreground">
              Conflicting Appointments
            </h3>
            <p className="mb-4 text-sm text-muted-foreground">
              The following appointments will be cancelled and refunded if you proceed:
            </p>

            <ul className="mb-4 max-h-48 space-y-2 overflow-y-auto">
              {conflictingAppointments.map((apt) => (
                <li key={apt.id} className="rounded-md bg-accent-light px-3 py-2 text-sm">
                  <div className="font-medium text-accent">{apt.patient.name}</div>
                  <div className="text-accent/80">
                    {new Date(apt.dateTime).toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'short',
                      day: 'numeric',
                    })}{' '}
                    at{' '}
                    {new Date(apt.dateTime).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex justify-end gap-2">
              <button
                onClick={handleCancelConflict}
                disabled={createMutation.isPending}
                className="rounded-md px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-muted"
              >
                Keep Appointments
              </button>
              <button
                onClick={handleConfirmCancellation}
                disabled={createMutation.isPending}
                className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50"
              >
                {createMutation.isPending ? 'Cancelling...' : 'Cancel & Add Exception'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
