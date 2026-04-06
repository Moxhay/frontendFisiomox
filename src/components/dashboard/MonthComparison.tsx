'use client';

import { TrendingUp, TrendingDown, Users, Banknote, CalendarCheck } from 'lucide-react';
import { useCompareStats } from '@/hooks/useAppointments';
import { formatCurrency } from '@/lib/format';

export function MonthComparison() {
  const { data, isLoading } = useCompareStats();

  if (isLoading) {
    return (
      <div className="rounded-lg border border-border bg-card p-4 2xl:p-6">
        <h3 className="text-lg font-semibold text-card-foreground 2xl:text-xl">Month Comparison</h3>
        <div className="mt-4 flex h-32 items-center justify-center text-muted-foreground">
          Loading...
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-lg border border-border bg-card p-4 2xl:p-6">
        <h3 className="text-lg font-semibold text-card-foreground 2xl:text-xl">Month Comparison</h3>
        <div className="mt-4 flex h-32 items-center justify-center text-muted-foreground">
          No data available
        </div>
      </div>
    );
  }

  const { currentMonth, previousMonth } = data;

  const patientsDiff = currentMonth.totalPatients - previousMonth.totalPatients;
  const revenueDiff = currentMonth.totalRevenue - previousMonth.totalRevenue;

  const patientsPercent =
    previousMonth.totalPatients > 0
      ? ((patientsDiff / previousMonth.totalPatients) * 100).toFixed(1)
      : currentMonth.totalPatients > 0
        ? '+100'
        : '0';

  const revenuePercent =
    previousMonth.totalRevenue > 0
      ? ((revenueDiff / previousMonth.totalRevenue) * 100).toFixed(1)
      : currentMonth.totalRevenue > 0
        ? '+100'
        : '0';

  const currentOccupancy =
    currentMonth.totalSlots > 0 ? (currentMonth.bookedSlots / currentMonth.totalSlots) * 100 : 0;

  const prevOccupancy =
    previousMonth.totalSlots > 0 ? (previousMonth.bookedSlots / previousMonth.totalSlots) * 100 : 0;

  const formatMonth = (monthStr: string) => {
    const [year, month] = monthStr.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const formatMonthShort = (monthStr: string) => {
    const [year, month] = monthStr.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('en-US', { month: 'short' });
  };

  const hasSlots = currentMonth.totalSlots > 0 || previousMonth.totalSlots > 0;

  return (
    <div className="rounded-lg border border-border bg-card p-4 2xl:p-6">
      <div className="mb-4 flex items-center justify-between 2xl:mb-6">
        <h3 className="text-lg font-semibold text-card-foreground 2xl:text-xl">Month Comparison</h3>
        <span className="text-xs text-muted-foreground">
          {formatMonth(currentMonth.month)} vs {formatMonth(previousMonth.month)}
        </span>
      </div>

      <div className="flex flex-col gap-6 sm:flex-row">
        {/* Occupancy - Current Month */}
        {hasSlots && (
          <>
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <CalendarCheck className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium text-card-foreground">
                  {formatMonthShort(currentMonth.month)} Occupancy
                </span>
              </div>
              <div className="flex items-end gap-2">
                <span className="text-2xl font-bold text-card-foreground">
                  {currentOccupancy.toFixed(0)}%
                </span>
                <span className="mb-1 text-xs text-muted-foreground">
                  {currentMonth.bookedSlots}/{currentMonth.totalSlots} slots
                </span>
              </div>
              <div className="h-2 rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${Math.min(100, currentOccupancy)}%` }}
                />
              </div>
            </div>

            {/* Occupancy - Previous Month */}
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <CalendarCheck className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium text-card-foreground">
                  {formatMonthShort(previousMonth.month)} Occupancy
                </span>
              </div>
              <div className="flex items-end gap-2">
                <span className="text-2xl font-bold text-card-foreground">
                  {prevOccupancy.toFixed(0)}%
                </span>
                <span className="mb-1 text-xs text-muted-foreground">
                  {previousMonth.bookedSlots}/{previousMonth.totalSlots} slots
                </span>
              </div>
              <div className="h-2 rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-muted-foreground transition-all"
                  style={{ width: `${Math.min(100, prevOccupancy)}%` }}
                />
              </div>
            </div>
          </>
        )}

        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium text-card-foreground">Patients</span>
          </div>
          <div className="flex items-end gap-2">
            <span className="text-2xl font-bold text-card-foreground">
              {currentMonth.totalPatients}
            </span>
            <div className="mb-1 flex items-center gap-1">
              {patientsDiff >= 0 ? (
                <TrendingUp className="h-3 w-3 text-success" />
              ) : (
                <TrendingDown className="h-3 w-3 text-accent" />
              )}
              <span
                className={`text-xs font-medium ${patientsDiff >= 0 ? 'text-success' : 'text-accent'}`}
              >
                {patientsDiff >= 0 ? '+' : ''}
                {patientsPercent}%
              </span>
            </div>
          </div>
          <div className="flex gap-1">
            <div className="h-2 flex-1 rounded-full bg-primary" />
            <div
              className="h-2 rounded-full bg-muted"
              style={{
                flex:
                  previousMonth.totalPatients > 0
                    ? previousMonth.totalPatients / Math.max(currentMonth.totalPatients, 1)
                    : 0,
              }}
            />
          </div>
          <div className="text-xs text-muted-foreground">
            vs {previousMonth.totalPatients} last month
          </div>
        </div>

        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2">
            <Banknote className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium text-card-foreground">Revenue</span>
          </div>
          <div className="flex items-end gap-2">
            <span className="text-2xl font-bold text-card-foreground">
              {formatCurrency(currentMonth.totalRevenue * 100)}
            </span>
            <div className="mb-1 flex items-center gap-1">
              {revenueDiff >= 0 ? (
                <TrendingUp className="h-3 w-3 text-success" />
              ) : (
                <TrendingDown className="h-3 w-3 text-accent" />
              )}
              <span
                className={`text-xs font-medium ${revenueDiff >= 0 ? 'text-success' : 'text-accent'}`}
              >
                {revenueDiff >= 0 ? '+' : ''}
                {revenuePercent}%
              </span>
            </div>
          </div>
          <div className="flex gap-1">
            <div className="h-2 flex-1 rounded-full bg-primary" />
            <div
              className="h-2 rounded-full bg-muted"
              style={{
                flex:
                  previousMonth.totalRevenue > 0
                    ? previousMonth.totalRevenue / Math.max(currentMonth.totalRevenue, 1)
                    : 0,
              }}
            />
          </div>
          <div className="text-xs text-muted-foreground">
            vs {formatCurrency(previousMonth.totalRevenue * 100)} last month
          </div>
        </div>
      </div>
    </div>
  );
}
