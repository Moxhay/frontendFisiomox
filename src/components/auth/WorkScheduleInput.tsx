'use client';

import { useState } from 'react';
import type { WorkSchedule } from '@/types/auth';

const DAYS = [
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
  { value: 0, label: 'Sunday' },
];

interface Props {
  schedules: WorkSchedule[];
  onChange: (schedules: WorkSchedule[]) => void;
  error?: string;
}

export function WorkScheduleInput({ schedules, onChange, error }: Props) {
  const [dayOfWeek, setDayOfWeek] = useState(1);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [localError, setLocalError] = useState('');

  const addSchedule = () => {
    setLocalError('');

    if (startTime >= endTime) {
      setLocalError('End time must be after start time');
      return;
    }

    const hasOverlap = schedules.some((s) => {
      if (s.dayOfWeek !== dayOfWeek) return false;
      return !(endTime <= s.startTime || startTime >= s.endTime);
    });

    if (hasOverlap) {
      setLocalError('This schedule overlaps with an existing one');
      return;
    }

    onChange([...schedules, { dayOfWeek, startTime, endTime }]);
  };

  const removeSchedule = (index: number) => {
    onChange(schedules.filter((_, i) => i !== index));
  };

  const getDayLabel = (day: number) => DAYS.find((d) => d.value === day)?.label || '';

  return (
    <div className="space-y-4">
      <label className="block text-sm font-medium text-foreground">Work Schedule</label>

      <div className="flex flex-wrap gap-2">
        <select
          value={dayOfWeek}
          onChange={(e) => setDayOfWeek(Number(e.target.value))}
          className="rounded-md border border-border bg-card px-3 py-2 text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        >
          {DAYS.map((day) => (
            <option key={day.value} value={day.value}>
              {day.label}
            </option>
          ))}
        </select>

        <input
          type="time"
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
          className="rounded-md border border-border bg-card px-3 py-2 text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />

        <span className="flex items-center text-muted-foreground">to</span>

        <input
          type="time"
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
          className="rounded-md border border-border bg-card px-3 py-2 text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />

        <button
          type="button"
          onClick={addSchedule}
          className="rounded-md bg-primary px-4 py-2 text-white hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary"
        >
          Add
        </button>
      </div>

      {(localError || error) && <p className="text-sm text-accent">{localError || error}</p>}

      {schedules.length > 0 && (
        <ul className="space-y-2">
          {schedules.map((schedule, index) => (
            <li
              key={index}
              className="flex items-center justify-between rounded-md bg-muted px-3 py-2"
            >
              <span className="text-sm text-foreground">
                {getDayLabel(schedule.dayOfWeek)}: {schedule.startTime} - {schedule.endTime}
              </span>
              <button
                type="button"
                onClick={() => removeSchedule(index)}
                className="text-accent hover:text-accent-hover"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}

      {schedules.length === 0 && (
        <p className="text-sm text-muted-foreground">Add at least one work schedule</p>
      )}
    </div>
  );
}
