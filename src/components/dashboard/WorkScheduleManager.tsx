'use client';

import { useState } from 'react';
import type { WorkSchedule } from '@/types/auth';
import type { ConflictingAppointment } from '@/types/appointment';
import { useWorkSchedule, useUpdateWorkSchedule } from '@/hooks/useWorkSchedule';

const DAYS = [
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
  { value: 0, label: 'Sun' },
];

const DAYS_FULL: Record<number, string> = {
  0: 'Sunday',
  1: 'Monday',
  2: 'Tuesday',
  3: 'Wednesday',
  4: 'Thursday',
  5: 'Friday',
  6: 'Saturday',
};

export function WorkScheduleManager() {
  const { data: serverSchedules, isLoading } = useWorkSchedule();
  const updateMutation = useUpdateWorkSchedule();

  const [editingSchedules, setEditingSchedules] = useState<WorkSchedule[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [dayOfWeek, setDayOfWeek] = useState(1);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');

  const [showConflictModal, setShowConflictModal] = useState(false);
  const [conflictingAppointments, setConflictingAppointments] = useState<ConflictingAppointment[]>(
    []
  );

  const schedules = editingSchedules ?? serverSchedules ?? [];
  const originalSchedules = serverSchedules ?? [];

  const hasChanges =
    JSON.stringify([...schedules].sort((a, b) => a.dayOfWeek - b.dayOfWeek)) !==
    JSON.stringify([...originalSchedules].sort((a, b) => a.dayOfWeek - b.dayOfWeek));

  const addSchedule = () => {
    setError(null);

    if (startTime >= endTime) {
      setError('End time must be after start time');
      return;
    }

    const hasOverlap = schedules.some((s) => {
      if (s.dayOfWeek !== dayOfWeek) return false;
      return !(endTime <= s.startTime || startTime >= s.endTime);
    });

    if (hasOverlap) {
      setError('This schedule overlaps with an existing one');
      return;
    }

    setEditingSchedules([...schedules, { dayOfWeek, startTime, endTime }]);
  };

  const removeSchedule = (index: number) => {
    setEditingSchedules(schedules.filter((_, i) => i !== index));
  };

  const handleSave = async (confirmCancellation = false) => {
    setError(null);
    setSuccess(false);

    try {
      await updateMutation.mutateAsync({ schedules, confirmCancellation });
      setEditingSchedules(null);
      setSuccess(true);
      setIsEditing(false);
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
        setError(error.message || 'Failed to save schedules');
      }
    }
  };

  const handleConfirmCancellation = () => {
    handleSave(true);
  };

  const handleCancelConflict = () => {
    setShowConflictModal(false);
    setConflictingAppointments([]);
  };

  const handleCancel = () => {
    setEditingSchedules(null);
    setIsEditing(false);
    setError(null);
  };

  const sortedSchedules = [...schedules].sort((a, b) => {
    const dayOrder = [1, 2, 3, 4, 5, 6, 0];
    return dayOrder.indexOf(a.dayOfWeek) - dayOrder.indexOf(b.dayOfWeek);
  });

  if (isLoading) {
    return (
      <div className="rounded-lg border border-border bg-card p-6">
        <p className="text-muted-foreground">Loading schedules...</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-card p-4 2xl:p-6">
      <div className="mb-4 flex items-center justify-between 2xl:mb-6">
        <h2 className="text-lg font-semibold text-card-foreground 2xl:text-xl">Work Schedule</h2>
        {!isEditing ? (
          <button
            onClick={() => {
              setEditingSchedules([...(serverSchedules ?? [])]);
              setIsEditing(true);
            }}
            className="rounded-md bg-muted px-3 py-1.5 text-sm font-medium text-card-foreground hover:bg-muted/80"
          >
            Edit
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={handleCancel}
              className="rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-muted"
            >
              Cancel
            </button>
            <button
              onClick={() => handleSave()}
              disabled={updateMutation.isPending || !hasChanges}
              className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50"
            >
              {updateMutation.isPending ? 'Saving...' : 'Save'}
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="mb-4 rounded-md bg-accent-light p-3 text-sm text-accent">{error}</div>
      )}

      {success && (
        <div className="mb-4 rounded-md bg-primary-light p-3 text-sm text-primary">
          Schedule updated successfully
        </div>
      )}

      {!isEditing && (
        <div className="space-y-2">
          {sortedSchedules.length === 0 ? (
            <p className="py-4 text-center text-muted-foreground">No schedule configured</p>
          ) : (
            <div className="grid gap-2">
              {DAYS.map((day) => {
                const daySchedules = sortedSchedules.filter((s) => s.dayOfWeek === day.value);
                return (
                  <div
                    key={day.value}
                    className="flex items-center justify-between rounded-md bg-muted px-3 py-2"
                  >
                    <span className="w-24 font-medium text-card-foreground">
                      {DAYS_FULL[day.value]}
                    </span>
                    <span className="text-muted-foreground">
                      {daySchedules.length > 0
                        ? daySchedules.map((s) => `${s.startTime} - ${s.endTime}`).join(', ')
                        : 'Off'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {isEditing && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={dayOfWeek}
              onChange={(e) => setDayOfWeek(Number(e.target.value))}
              className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {DAYS.map((day) => (
                <option key={day.value} value={day.value}>
                  {DAYS_FULL[day.value]}
                </option>
              ))}
            </select>

            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />

            <span className="text-muted-foreground">to</span>

            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />

            <button
              type="button"
              onClick={addSchedule}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover"
            >
              Add
            </button>
          </div>

          {sortedSchedules.length > 0 && (
            <ul className="space-y-2">
              {sortedSchedules.map((schedule, index) => (
                <li
                  key={`${schedule.dayOfWeek}-${schedule.startTime}-${index}`}
                  className="flex items-center justify-between rounded-md bg-muted px-3 py-2"
                >
                  <span className="text-sm text-card-foreground">
                    {DAYS_FULL[schedule.dayOfWeek]}: {schedule.startTime} - {schedule.endTime}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeSchedule(schedules.indexOf(schedule))}
                    className="text-sm text-accent hover:text-accent-hover"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}

          {sortedSchedules.length === 0 && (
            <p className="text-sm text-muted-foreground">Add at least one work schedule</p>
          )}
        </div>
      )}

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
                disabled={updateMutation.isPending}
                className="rounded-md px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-muted"
              >
                Keep Appointments
              </button>
              <button
                onClick={handleConfirmCancellation}
                disabled={updateMutation.isPending}
                className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50"
              >
                {updateMutation.isPending ? 'Cancelling...' : 'Cancel & Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
