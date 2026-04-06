'use client';

import { useState, useEffect, Fragment, useMemo } from 'react';
import { useWeekAppointments } from '@/hooks/useAppointments';
import { useWorkSchedule } from '@/hooks/useWorkSchedule';
import type { Appointment } from '@/types/appointment';
import type { WorkSchedule } from '@/types/auth';

interface PhysioCalendarProps {
  onSelectAppointment: (appointment: Appointment) => void;
  onAppointmentsLoaded?: (appointments: Appointment[]) => void;
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getWeekDates(weekOffset: number): Date[] {
  const today = new Date();
  const currentDay = today.getDay();
  // If Sunday (0), go back 6 days to Monday; otherwise go back (currentDay - 1) days
  const daysToMonday = currentDay === 0 ? 6 : currentDay - 1;
  const monday = new Date(today);
  monday.setDate(today.getDate() - daysToMonday + weekOffset * 7);

  const dates: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    dates.push(date);
  }
  return dates;
}

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isSlotPast(date: Date, hour: string): boolean {
  const now = new Date();
  const slotDate = new Date(date);
  const hourNum = parseInt(hour.split(':')[0]);
  slotDate.setHours(hourNum, 0, 0, 0);
  return slotDate < now;
}

export function PhysioCalendar({ onSelectAppointment, onAppointmentsLoaded }: PhysioCalendarProps) {
  const [weekOffset, setWeekOffset] = useState(0);

  const weekDates = getWeekDates(weekOffset);
  const startDate = formatDate(weekDates[0]);

  const { data: appointments = [], isLoading: loadingAppointments } =
    useWeekAppointments(startDate);
  const { data: workSchedules = [], isLoading: loadingSchedules } = useWorkSchedule();

  // Build a map of work schedules by day (supports split schedules)
  const workSchedulesByDay = useMemo(() => {
    return workSchedules.reduce(
      (acc, ws) => {
        if (!acc[ws.dayOfWeek]) {
          acc[ws.dayOfWeek] = [];
        }
        acc[ws.dayOfWeek].push(ws);
        return acc;
      },
      {} as Record<number, WorkSchedule[]>
    );
  }, [workSchedules]);

  // Calculate hours dynamically based on work schedules
  const hours = useMemo(() => {
    if (workSchedules.length === 0) {
      // Default fallback if no schedules
      return Array.from({ length: 10 }, (_, i) => `${(i + 9).toString().padStart(2, '0')}:00`);
    }
    const minStart = Math.min(...workSchedules.map((ws) => parseInt(ws.startTime.split(':')[0])));
    const maxEnd = Math.max(...workSchedules.map((ws) => parseInt(ws.endTime.split(':')[0])));
    const result: string[] = [];
    for (let h = minStart; h < maxEnd; h++) {
      result.push(`${h.toString().padStart(2, '0')}:00`);
    }
    return result;
  }, [workSchedules]);

  // Call onAppointmentsLoaded when data changes and we're on current week
  useEffect(() => {
    if (weekOffset === 0 && appointments.length > 0 && onAppointmentsLoaded) {
      onAppointmentsLoaded(appointments);
    }
  }, [appointments, weekOffset, onAppointmentsLoaded]);

  const todayStr = formatDate(new Date());

  const getWeekRange = () => {
    const start = weekDates[0];
    const end = weekDates[6];
    const monthStart = start.toLocaleDateString('en-US', { month: 'short' });
    const monthEnd = end.toLocaleDateString('en-US', { month: 'short' });

    if (monthStart === monthEnd) {
      return `${start.getDate()} - ${end.getDate()} ${monthStart}`;
    }
    return `${start.getDate()} ${monthStart} - ${end.getDate()} ${monthEnd}`;
  };

  const getAppointmentForSlot = (date: Date, hour: string): Appointment | null => {
    const dateStr = formatDate(date);
    const hourNum = parseInt(hour.split(':')[0]);

    return (
      appointments.find((apt) => {
        const aptDate = new Date(apt.dateTime);
        const aptDateStr = formatDate(aptDate);
        const aptHour = aptDate.getHours();
        return aptDateStr === dateStr && aptHour === hourNum;
      }) || null
    );
  };

  const isWithinWorkSchedule = (date: Date, hour: string): boolean => {
    const dayOfWeek = date.getDay();
    const schedules = workSchedulesByDay[dayOfWeek];
    if (!schedules || schedules.length === 0) return false;

    const hourNum = parseInt(hour.split(':')[0]);

    // Check if hour falls within any of the work schedules for this day
    return schedules.some((schedule) => {
      const startHour = parseInt(schedule.startTime.split(':')[0]);
      const endHour = parseInt(schedule.endTime.split(':')[0]);
      return hourNum >= startHour && hourNum < endHour;
    });
  };

  const getSlotStyle = (apt: Appointment, isPast: boolean) => {
    if (isPast) {
      return 'bg-muted text-muted-foreground';
    }
    const statusColors = {
      PENDING: 'bg-accent-light text-accent hover:opacity-80',
      CONFIRMED: 'bg-primary-light text-primary hover:opacity-80',
      CANCELLED: 'bg-muted text-muted-foreground',
    };
    return statusColors[apt.status];
  };

  const isLoading = loadingAppointments || loadingSchedules;

  if (isLoading) {
    return (
      <div className="rounded-lg border border-border bg-card p-6">
        <div className="flex items-center justify-end py-12">
          <div className="text-muted-foreground">Loading calendar...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-card p-4 2xl:p-6 overflow-hidden flex-1 flex flex-col">
      <div className="mb-4 flex items-center justify-end 2xl:mb-6">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setWeekOffset(0)}
            className="rounded-md bg-primary/20 px-3 py-1.5 text-sm font-bold text-primary hover:bg-primary/30"
          >
            Today
          </button>
          <div className="flex items-center">
            <button
              onClick={() => setWeekOffset((w) => w - 1)}
              className="rounded-l-md border border-border p-2 text-muted-foreground hover:bg-muted"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>
            <span className="border-y border-border px-4 py-2 text-sm font-medium text-card-foreground">
              {getWeekRange()}
            </span>
            <button
              onClick={() => setWeekOffset((w) => w + 1)}
              className="rounded-r-md border border-border p-2 text-muted-foreground hover:bg-muted"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0 flex-1 flex flex-col">
        <div className="min-w-[600px] flex-1 flex flex-col w-full">
          <div className="grid gap-1 grid-cols-[3rem_repeat(7,1fr)]">
            <div className="p-2" />
            {weekDates.map((date) => {
              const dateStr = formatDate(date);
              const isToday = dateStr === todayStr;
              const isPastDay = dateStr < todayStr;

              return (
                <div
                  key={dateStr}
                  className={`rounded-lg p-2 text-center transition-colors 2xl:p-3 ${
                    isToday ? 'bg-primary-light' : isPastDay ? 'bg-muted' : 'bg-muted/50'
                  }`}
                >
                  <div
                    className={`text-xs font-medium 2xl:text-sm ${
                      isToday ? 'text-primary' : isPastDay ? 'text-muted-foreground/50' : 'text-muted-foreground'
                    }`}
                  >
                    {DAY_NAMES[date.getDay()]}
                  </div>
                  <div
                    className={`text-lg font-semibold 2xl:text-xl ${
                      isToday ? 'text-primary' : isPastDay ? 'text-muted-foreground/50' : 'text-foreground'
                    }`}
                  >
                    {date.getDate()}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-1 grid gap-1 flex-1 grid-cols-[3rem_repeat(7,1fr)] auto-rows-fr">
            {hours.map((hour) => (
              <Fragment key={`hour-${hour}`}>
                <div className="flex items-center justify-end pr-2 text-xs text-muted-foreground 2xl:text-sm">
                  {hour}
                </div>
                {weekDates.map((date) => {
                  const dateStr = formatDate(date);
                  const isPast = isSlotPast(date, hour);
                  const apt = getAppointmentForSlot(date, hour);
                  const isWorkTime = isWithinWorkSchedule(date, hour);

                  if (apt) {
                    return (
                      <button
                        key={`${dateStr}-${hour}`}
                        onClick={() => onSelectAppointment(apt)}
                        className={`min-h-12 rounded-md px-1 text-xs font-medium transition-colors truncate 2xl:text-sm ${getSlotStyle(apt, isPast)}`}
                      >
                        {apt.patient.name.split(' ')[0]}
                      </button>
                    );
                  }

                  // Empty slot
                  if (isPast) {
                    return (
                      <div key={`${dateStr}-${hour}`} className="min-h-12 rounded-md bg-muted" />
                    );
                  }

                  if (isWorkTime) {
                    // Available slot (within work hours, no appointment)
                    return (
                      <div
                        key={`${dateStr}-${hour}`}
                        className="min-h-12 rounded-md bg-success-light border border-success/30"
                      />
                    );
                  }

                  // Check if it's a break (hour is between two work schedules on the same day)
                  const daySchedules = workSchedulesByDay[date.getDay()];
                  const hourNum = parseInt(hour.split(':')[0]);

                  // Only show as "Break" if day has split schedule (2+ schedules)
                  // AND the hour is between the end of one schedule and start of another
                  let isBreak = false;
                  if (daySchedules && daySchedules.length > 1) {
                    const sortedSchedules = [...daySchedules].sort(
                      (a, b) => parseInt(a.startTime) - parseInt(b.startTime)
                    );
                    // Check if hour falls between any two consecutive schedules
                    for (let i = 0; i < sortedSchedules.length - 1; i++) {
                      const endOfCurrent = parseInt(sortedSchedules[i].endTime.split(':')[0]);
                      const startOfNext = parseInt(sortedSchedules[i + 1].startTime.split(':')[0]);
                      if (hourNum >= endOfCurrent && hourNum < startOfNext) {
                        isBreak = true;
                        break;
                      }
                    }
                  }

                  if (isBreak) {
                    // Break time (between work schedules) - striped pattern
                    return (
                      <div
                        key={`${dateStr}-${hour}`}
                        className="min-h-12 rounded-md"
                        style={{
                          background:
                            'repeating-linear-gradient(45deg, #fed7aa, #fed7aa 4px, #fdba74 4px, #fdba74 8px)',
                        }}
                      />
                    );
                  }

                  // Not working (day off or outside work hours)
                  return (
                    <div
                      key={`${dateStr}-${hour}`}
                      className="min-h-12 rounded-md"
                      style={{
                        background:
                          'repeating-linear-gradient(45deg, #f4f4f5, #f4f4f5 4px, #e4e4e7 4px, #e4e4e7 8px)',
                      }}
                    />
                  );
                })}
              </Fragment>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs 2xl:mt-6 2xl:gap-6 2xl:text-sm">
        <div className="flex items-center gap-1">
          <div className="h-4 w-4 rounded bg-success-light border border-success/30" />
          <span className="text-muted-foreground">Available</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="h-4 w-4 rounded bg-primary-light" />
          <span className="text-muted-foreground">Confirmed</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="h-4 w-4 rounded bg-accent-light" />
          <span className="text-muted-foreground">Pending</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="h-4 w-4 rounded bg-muted" />
          <span className="text-muted-foreground">Past</span>
        </div>
        <div className="flex items-center gap-1">
          <div
            className="h-4 w-4 rounded"
            style={{
              background:
                'repeating-linear-gradient(45deg, #fed7aa, #fed7aa 2px, #fdba74 2px, #fdba74 4px)',
            }}
          />
          <span className="text-muted-foreground">Break</span>
        </div>
        <div className="flex items-center gap-1">
          <div
            className="h-4 w-4 rounded"
            style={{
              background:
                'repeating-linear-gradient(45deg, #f4f4f5, #f4f4f5 2px, #e4e4e7 2px, #e4e4e7 4px)',
            }}
          />
          <span className="text-muted-foreground">Day off</span>
        </div>
      </div>
    </div>
  );
}
