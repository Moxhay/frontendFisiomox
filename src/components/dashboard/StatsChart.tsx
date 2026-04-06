'use client';

import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAppointmentStats } from '@/hooks/useAppointments';

type Period = 'week' | 'month';

export function StatsChart() {
  const [period, setPeriod] = useState<Period>('week');
  const { data: stats = [], isLoading } = useAppointmentStats(period);

  const chartData = stats.map((stat) => {
    const date = new Date(stat.date);
    const label =
      period === 'week'
        ? date.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' })
        : date.getDate().toString();
    return {
      name: label,
      sessions: stat.patients,
    };
  });

  const hasData = chartData.some((d) => d.sessions > 0);

  return (
    <div className="rounded-lg border border-border bg-card p-4 2xl:p-6">
      <div className="mb-4 flex items-center justify-between 2xl:mb-6">
        <h3 className="text-lg font-semibold text-card-foreground 2xl:text-xl">
          Sessions {period === 'week' ? 'This Week' : 'This Month'}
        </h3>
        <div className="flex rounded-md border border-border">
          <button
            onClick={() => setPeriod('week')}
            className={`px-3 py-1 text-sm font-medium transition-colors ${
              period === 'week'
                ? 'bg-foreground text-background'
                : 'text-muted-foreground hover:bg-muted'
            } rounded-l-md`}
          >
            Week
          </button>
          <button
            onClick={() => setPeriod('month')}
            className={`px-3 py-1 text-sm font-medium transition-colors ${
              period === 'month'
                ? 'bg-foreground text-background'
                : 'text-muted-foreground hover:bg-muted'
            } rounded-r-md`}
          >
            Month
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex h-60 items-center justify-center text-muted-foreground 2xl:h-72">
          Loading...
        </div>
      ) : !hasData ? (
        <div className="flex h-60 items-center justify-center text-muted-foreground 2xl:h-72">
          No data for this period
        </div>
      ) : (
        <div className="h-60 2xl:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12 }}
                className="fill-muted-foreground"
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12 }}
                className="fill-muted-foreground"
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--card)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: 'var(--card-foreground)',
                }}
                formatter={(value) => [`${value} sessions`, 'Sessions']}
                labelStyle={{ color: 'var(--foreground)' }}
              />
              <Bar dataKey="sessions" fill="var(--primary)" radius={[4, 4, 0, 0]} maxBarSize={48} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
