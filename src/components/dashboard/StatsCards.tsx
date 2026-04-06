'use client';

import { TrendingUp, TrendingDown, Banknote, CalendarCheck, XCircle } from 'lucide-react';
import { useCompareStats } from '@/hooks/useAppointments';
import { formatCurrency } from '@/lib/format';

export function StatsCards() {
  const { data, isLoading } = useCompareStats();

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="rounded-lg border border-border bg-card p-4 animate-pulse">
            <div className="h-4 w-20 rounded bg-muted mb-3" />
            <div className="h-8 w-24 rounded bg-muted mb-2" />
            <div className="h-3 w-16 rounded bg-muted" />
          </div>
        ))}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-lg border border-border bg-card p-6 text-center text-muted-foreground">
        No data available
      </div>
    );
  }

  const { currentMonth, previousMonth } = data;

  const sessionsDiff = currentMonth.totalPatients - previousMonth.totalPatients;
  const revenueDiff = currentMonth.totalRevenue - previousMonth.totalRevenue;

  const sessionsPercent =
    previousMonth.totalPatients > 0
      ? ((sessionsDiff / previousMonth.totalPatients) * 100).toFixed(0)
      : currentMonth.totalPatients > 0
        ? '+100'
        : '0';

  const revenuePercent =
    previousMonth.totalRevenue > 0
      ? ((revenueDiff / previousMonth.totalRevenue) * 100).toFixed(0)
      : currentMonth.totalRevenue > 0
        ? '+100'
        : '0';

  const currentOccupancy =
    currentMonth.totalSlots > 0 ? (currentMonth.bookedSlots / currentMonth.totalSlots) * 100 : 0;

  const prevOccupancy =
    previousMonth.totalSlots > 0 ? (previousMonth.bookedSlots / previousMonth.totalSlots) * 100 : 0;

  const occupancyDiff = currentOccupancy - prevOccupancy;

  const cancellations = currentMonth.cancelledAppointments;
  const prevCancellations = previousMonth.cancelledAppointments;
  const cancellationsDiff = cancellations - prevCancellations;

  const hasSlots = currentMonth.totalSlots > 0 || previousMonth.totalSlots > 0;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="rounded-lg border border-border bg-card p-4">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Banknote className="h-4 w-4" />
          <span className="text-sm font-medium">Revenue</span>
        </div>
        <div className="mt-2 flex items-end gap-2">
          <span className="text-2xl font-bold text-card-foreground">
            {formatCurrency(currentMonth.totalRevenue * 100)}
          </span>
          <div className="mb-1 flex items-center gap-1">
            {revenueDiff >= 0 ? (
              <TrendingUp className="h-3 w-3 text-primary" />
            ) : (
              <TrendingDown className="h-3 w-3 text-accent" />
            )}
            <span
              className={`text-xs font-medium ${revenueDiff >= 0 ? 'text-primary' : 'text-accent'}`}
            >
              {revenueDiff >= 0 ? '+' : ''}
              {revenuePercent}%
            </span>
          </div>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          vs {formatCurrency(previousMonth.totalRevenue * 100)} last month
        </p>
      </div>

      <div className="rounded-lg border border-border bg-card p-4">
        <div className="flex items-center gap-2 text-muted-foreground">
          <CalendarCheck className="h-4 w-4" />
          <span className="text-sm font-medium">Sessions</span>
        </div>
        <div className="mt-2 flex items-end gap-2">
          <span className="text-2xl font-bold text-card-foreground">
            {currentMonth.totalPatients}
          </span>
          <div className="mb-1 flex items-center gap-1">
            {sessionsDiff >= 0 ? (
              <TrendingUp className="h-3 w-3 text-primary" />
            ) : (
              <TrendingDown className="h-3 w-3 text-accent" />
            )}
            <span
              className={`text-xs font-medium ${sessionsDiff >= 0 ? 'text-primary' : 'text-accent'}`}
            >
              {sessionsDiff >= 0 ? '+' : ''}
              {sessionsPercent}%
            </span>
          </div>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          vs {previousMonth.totalPatients} last month
        </p>
      </div>

      {/* Occupancy - consolidated */}
      {hasSlots && (
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <CalendarCheck className="h-4 w-4" />
            <span className="text-sm font-medium">Occupancy</span>
          </div>
          <div className="mt-2 flex items-end gap-2">
            <span className="text-2xl font-bold text-card-foreground">
              {currentOccupancy.toFixed(0)}%
            </span>
            <div className="mb-1 flex items-center gap-1">
              {occupancyDiff >= 0 ? (
                <TrendingUp className="h-3 w-3 text-primary" />
              ) : (
                <TrendingDown className="h-3 w-3 text-accent" />
              )}
              <span
                className={`text-xs font-medium ${occupancyDiff >= 0 ? 'text-primary' : 'text-accent'}`}
              >
                {occupancyDiff >= 0 ? '+' : ''}
                {occupancyDiff.toFixed(0)}%
              </span>
            </div>
          </div>
          <div className="mt-2">
            <div className="h-2 rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${Math.min(100, currentOccupancy)}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {currentMonth.bookedSlots}/{currentMonth.totalSlots} slots booked
            </p>
          </div>
        </div>
      )}

      <div className="rounded-lg border border-border bg-card p-4">
        <div className="flex items-center gap-2 text-muted-foreground">
          <XCircle className="h-4 w-4" />
          <span className="text-sm font-medium">Cancellations</span>
        </div>
        <div className="mt-2 flex items-end gap-2">
          <span className="text-2xl font-bold text-card-foreground">{cancellations}</span>
          {cancellations > 0 && cancellationsDiff !== 0 && (
            <div className="mb-1 flex items-center gap-1">
              {cancellationsDiff < 0 ? (
                <TrendingDown className="h-3 w-3 text-primary" />
              ) : (
                <TrendingUp className="h-3 w-3 text-accent" />
              )}
              <span
                className={`text-xs font-medium ${cancellationsDiff < 0 ? 'text-primary' : 'text-accent'}`}
              >
                {cancellationsDiff > 0 ? '+' : ''}
                {cancellationsDiff}
              </span>
            </div>
          )}
        </div>
        <p className="mt-1 text-xs text-muted-foreground">vs {prevCancellations} last month</p>
      </div>
    </div>
  );
}
