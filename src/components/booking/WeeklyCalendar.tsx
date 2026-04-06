'use client';

import { useState, useMemo, Fragment } from 'react';
import { useWeekSlots } from '@/hooks/useAppointments';
import type { WorkSchedule } from '@/types/auth';

interface WeeklyCalendarProps {
  physioId: string;
  workSchedules: WorkSchedule[];
  onSelectSlot: (date: string, time: string) => void;
}

interface DaySlots {
  date: string;
  dayName: string;
  dayNumber: number;
  dayOfWeek: number;
  slots: string[];
  isWorkDay: boolean;
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getWeekDates(weekOffset: number): Date[] {
  const today = new Date();
  const currentDay = today.getDay();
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

export function WeeklyCalendar({ physioId, workSchedules, onSelectSlot }: WeeklyCalendarProps) {
  const [weekOffset, setWeekOffset] = useState(0);

  const weekDates = useMemo(() => getWeekDates(weekOffset), [weekOffset]);
  const startDate = formatDate(weekDates[0]);

  const { data: slotsMap = {}, isLoading } = useWeekSlots(physioId, startDate);

  const workScheduleByDay = useMemo(
    () =>
      workSchedules.reduce(
        (acc, ws) => {
          acc[ws.dayOfWeek] = ws;
          return acc;
        },
        {} as Record<number, WorkSchedule>
      ),
    [workSchedules]
  );

  const allHours = useMemo(() => {
    if (workSchedules.length === 0) return [];
    const minStart = Math.min(...workSchedules.map((ws) => parseInt(ws.startTime.split(':')[0])));
    const maxEnd = Math.max(...workSchedules.map((ws) => parseInt(ws.endTime.split(':')[0])));
    const hours: string[] = [];
    for (let h = minStart; h < maxEnd; h++) {
      hours.push(`${h.toString().padStart(2, '0')}:00`);
    }
    return hours;
  }, [workSchedules]);

  const weekData: DaySlots[] = useMemo(() => {
    return weekDates.map((date) => {
      const dateStr = formatDate(date);
      const dayOfWeek = date.getDay();
      const slots = slotsMap[dateStr] || [];

      return {
        date: dateStr,
        dayName: DAY_NAMES[dayOfWeek],
        dayNumber: date.getDate(),
        dayOfWeek,
        slots,
        isWorkDay: slots.length > 0 || !!workScheduleByDay[dayOfWeek],
      };
    });
  }, [weekDates, slotsMap, workScheduleByDay]);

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

  const getSlotStatus = (
    day: DaySlots,
    hour: string
  ): 'available' | 'occupied' | 'no-work' | 'past' => {
    const now = new Date();
    const today = formatDate(now);
    const currentHour = now.getHours();

    if (day.date < today) return 'past';

    if (day.date === today) {
      const hourNum = parseInt(hour.split(':')[0]);
      if (hourNum <= currentHour) return 'past';
    }

    const schedule = workScheduleByDay[day.dayOfWeek];
    if (!schedule) return 'no-work';

    const hourNum = parseInt(hour.split(':')[0]);
    const startHour = parseInt(schedule.startTime.split(':')[0]);
    const endHour = parseInt(schedule.endTime.split(':')[0]);

    if (hourNum < startHour || hourNum >= endHour) return 'no-work';

    if (day.slots.includes(hour)) return 'available';
    return 'occupied';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-muted-foreground">Loading calendar...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          onClick={() => setWeekOffset((w) => w - 1)}
          disabled={weekOffset <= 0}
          className="rounded-md p-2 text-muted-foreground hover:bg-muted disabled:opacity-30"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>
        <span className="font-medium text-foreground">{getWeekRange()}</span>
        <button
          onClick={() => setWeekOffset((w) => w + 1)}
          disabled={weekOffset >= 4}
          className="rounded-md p-2 text-muted-foreground hover:bg-muted disabled:opacity-30"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[600px]">
          <div className="grid grid-cols-8 gap-1">
            <div className="p-2" />
            {weekData.map((day) => {
              const hasWorkSchedule = !!workScheduleByDay[day.dayOfWeek];
              const isPastDay = day.date < formatDate(new Date());

              return (
                <div
                  key={day.date}
                  className={`rounded-lg p-2 text-center transition-colors ${
                    !hasWorkSchedule
                      ? 'bg-muted'
                      : isPastDay
                        ? 'bg-muted/50'
                        : 'bg-primary-light/30'
                  }`}
                >
                  <div
                    className={`text-xs font-medium ${
                      !hasWorkSchedule ? 'text-muted-foreground/50' : 'text-muted-foreground'
                    }`}
                  >
                    {day.dayName}
                  </div>
                  <div
                    className={`text-lg font-semibold ${
                      !hasWorkSchedule
                        ? 'text-muted-foreground/50'
                        : isPastDay
                          ? 'text-muted-foreground/50'
                          : 'text-foreground'
                    }`}
                  >
                    {day.dayNumber}
                  </div>
                  {!hasWorkSchedule && <div className="text-[10px] text-muted-foreground/50">Off</div>}
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-8 gap-1">
            {allHours.map((hour) => (
              <Fragment key={`hour-${hour}`}>
                <div className="flex items-center justify-end pr-2 text-xs text-muted-foreground">
                  {hour}
                </div>
                {weekData.map((day) => {
                  const status = getSlotStatus(day, hour);
                  const isClickable = status === 'available';

                  return (
                    <button
                      key={`${day.date}-${hour}`}
                      onClick={() => isClickable && onSelectSlot(day.date, hour)}
                      disabled={!isClickable}
                      className={`h-10 rounded-md text-xs font-medium transition-colors ${
                        status === 'available'
                          ? 'bg-primary-light text-primary hover:bg-primary-light/70 cursor-pointer'
                          : status === 'occupied'
                            ? 'bg-accent-light text-accent cursor-not-allowed'
                            : status === 'past'
                              ? 'bg-muted text-muted-foreground/50 cursor-not-allowed'
                              : 'bg-muted/50 text-muted-foreground/30 cursor-not-allowed'
                      }`}
                    >
                      {status === 'available' && '✓'}
                      {status === 'occupied' && '×'}
                    </button>
                  );
                })}
              </Fragment>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
        <div className="flex items-center gap-1">
          <div className="h-4 w-4 rounded bg-primary-light" />
          <span className="text-muted-foreground">Available</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="h-4 w-4 rounded bg-accent-light" />
          <span className="text-muted-foreground">Occupied</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="h-4 w-4 rounded bg-muted" />
          <span className="text-muted-foreground">Past</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="h-4 w-4 rounded bg-muted/50 border border-border" />
          <span className="text-muted-foreground">Not working</span>
        </div>
      </div>
    </div>
  );
}
