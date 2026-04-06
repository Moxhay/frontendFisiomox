'use client';

import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, ArrowLeft, Calendar, Clock } from 'lucide-react';
import { useWeekSlots } from '@/hooks/useAppointments';
import { Skeleton } from '@/components/ui/Skeleton';
import type { WorkSchedule } from '@/types/auth';

interface MonthlyCalendarProps {
  physioId: string;
  physioName?: string;
  workSchedules: WorkSchedule[];
  selectedTime?: string | null;
  onSelectSlot: (date: string, time: string) => void;
}

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getMonthDays(year: number, month: number): (Date | null)[] {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();

  let startDayOfWeek = firstDay.getDay() - 1;
  if (startDayOfWeek < 0) startDayOfWeek = 6;

  const days: (Date | null)[] = [];

  for (let i = 0; i < startDayOfWeek; i++) {
    days.push(null);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    days.push(new Date(year, month, d));
  }

  return days;
}

function getWeekStartForDate(date: Date): string {
  const d = new Date(date);
  const day = d.getDay();
  const daysToMonday = day === 0 ? 6 : day - 1;
  d.setDate(d.getDate() - daysToMonday);
  return formatDate(d);
}

type View = 'calendar' | 'times';

export function MonthlyCalendar({
  physioId,
  physioName,
  workSchedules,
  selectedTime: selectedTimeProp,
  onSelectSlot,
}: MonthlyCalendarProps) {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [view, setView] = useState<View>('calendar');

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

  const monthDays = useMemo(
    () => getMonthDays(currentYear, currentMonth),
    [currentYear, currentMonth]
  );

  // Fetch slots for the week containing the selected date
  const weekStart = selectedDate ? getWeekStartForDate(new Date(selectedDate)) : '';
  const { data: slotsMap = {}, isLoading: slotsLoading } = useWeekSlots(physioId, weekStart);

  const availableSlots = selectedDate ? slotsMap[selectedDate] || [] : [];

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const canGoPrev = () => {
    const todayMonth = today.getMonth();
    const todayYear = today.getFullYear();
    return currentYear > todayYear || (currentYear === todayYear && currentMonth > todayMonth);
  };

  const canGoNext = () => {
    const maxDate = new Date(today);
    maxDate.setMonth(maxDate.getMonth() + 2);
    return new Date(currentYear, currentMonth) < maxDate;
  };

  const isDaySelectable = (date: Date): boolean => {
    const todayStr = formatDate(today);
    const dateStr = formatDate(date);

    if (dateStr < todayStr) return false;

    const dayOfWeek = date.getDay();
    return !!workScheduleByDay[dayOfWeek];
  };

  const handleDateClick = (date: Date) => {
    if (isDaySelectable(date)) {
      setSelectedDate(formatDate(date));
      setView('times');
    }
  };

  const handleBackToCalendar = () => {
    setView('calendar');
    setSelectedDate(null);
  };

  const handleTimeSelect = (time: string) => {
    if (selectedDate) {
      onSelectSlot(selectedDate, time);
    }
  };

  const formatSelectedDateFull = () => {
    if (!selectedDate) return '';
    const date = new Date(selectedDate);
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  };

  // Calendar View
  if (view === 'calendar') {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <button
            onClick={handlePrevMonth}
            disabled={!canGoPrev()}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted disabled:opacity-30"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <h3 className="text-lg font-semibold text-card-foreground">
            {MONTH_NAMES[currentMonth]} {currentYear}
          </h3>
          <button
            onClick={handleNextMonth}
            disabled={!canGoNext()}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted disabled:opacity-30"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <div>
          <div className="mb-2 grid grid-cols-7 gap-1">
            {DAY_NAMES.map((day) => (
              <div key={day} className="py-2 text-center text-xs font-medium text-muted-foreground">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {monthDays.map((date, index) => {
              if (!date) {
                return <div key={`empty-${index}`} className="aspect-square" />;
              }

              const dateStr = formatDate(date);
              const isToday = dateStr === formatDate(today);
              const isSelectable = isDaySelectable(date);
              const isPast = dateStr < formatDate(today);
              const dayOfWeek = date.getDay();
              const isWorkDay = !!workScheduleByDay[dayOfWeek];

              return (
                <button
                  key={dateStr}
                  onClick={() => handleDateClick(date)}
                  disabled={!isSelectable}
                  className={`
                    aspect-square flex items-center justify-center rounded-lg text-sm font-medium transition-all
                    ${
                      isToday
                        ? 'bg-primary text-white'
                        : isSelectable
                          ? 'bg-primary-light/50 text-primary hover:bg-primary-light hover:scale-105'
                          : isPast
                            ? 'text-muted-foreground/40'
                            : !isWorkDay
                              ? 'text-muted-foreground/30'
                              : 'text-muted-foreground'
                    }
                    ${isSelectable ? 'cursor-pointer' : 'cursor-not-allowed'}
                  `}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>
        </div>

        <p className="text-center text-sm text-muted-foreground">
          Tap a highlighted date to see available times
        </p>
      </div>
    );
  }

  // Times View
  return (
    <div className="space-y-6">
      <button
        onClick={handleBackToCalendar}
        className="flex items-center gap-2 text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to calendar
      </button>

      <div className="flex items-center gap-4 rounded-lg border border-border bg-muted/30 p-4">
        <div className="flex h-16 w-16 flex-col items-center justify-center rounded-lg bg-primary text-center">
          <span className="text-2xl font-bold text-white">
            {selectedDate ? new Date(selectedDate).getDate() : ''}
          </span>
          <span className="text-xs font-medium uppercase text-white/80">
            {selectedDate
              ? new Date(selectedDate).toLocaleDateString('en-US', { month: 'short' })
              : ''}
          </span>
        </div>
        <div>
          <p className="font-semibold text-card-foreground">{formatSelectedDateFull()}</p>
          {physioName && <p className="text-sm text-muted-foreground">{physioName}</p>}
        </div>
      </div>

      <div>
        <div className="mb-4 flex items-center gap-2">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <h4 className="text-sm font-medium text-card-foreground">Choose a time</h4>
        </div>

        {slotsLoading ? (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-12 rounded-lg" />
            ))}
          </div>
        ) : availableSlots.length === 0 ? (
          <div className="rounded-lg border border-border bg-muted/30 py-12 text-center">
            <Calendar className="mx-auto h-10 w-10 text-muted-foreground/50" />
            <p className="mt-4 text-sm font-medium text-card-foreground">No available slots</p>
            <p className="mt-1 text-sm text-muted-foreground">Try selecting a different date</p>
            <button
              onClick={handleBackToCalendar}
              className="mt-4 text-sm font-medium text-primary hover:underline"
            >
              Choose another date
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
            {availableSlots.map((time) => {
              const isSelected = selectedTimeProp === time;
              return (
                <button
                  key={time}
                  onClick={() => handleTimeSelect(time)}
                  className={`rounded-lg border-2 px-4 py-3 text-base font-semibold transition-all hover:scale-105 ${
                    isSelected
                      ? 'border-primary bg-primary text-white'
                      : 'border-primary/20 bg-primary-light/30 text-primary hover:border-primary hover:bg-primary hover:text-white'
                  }`}
                >
                  {time}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
