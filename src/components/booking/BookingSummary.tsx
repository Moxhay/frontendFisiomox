'use client';

import { User, Calendar, Clock, ArrowRight } from 'lucide-react';
import type { Physio } from '@/types/appointment';
import { formatCurrency } from '@/lib/format';

interface BookingSummaryProps {
  physio: Physio | null;
  date: string | null;
  time: string | null;
  canContinue: boolean;
  onContinue?: () => void;
  isLoading?: boolean;
  buttonLabel?: string;
}

export function BookingSummary({
  physio,
  date,
  time,
  canContinue,
  onContinue,
  isLoading,
  buttonLabel = 'Continue',
}: BookingSummaryProps) {
  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  const priceDisplay = physio?.pricePerSession ? formatCurrency(physio.pricePerSession) : '---';

  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <h3 className="mb-4 text-sm font-semibold text-card-foreground">Your booking</h3>

      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-muted">
            <User className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted-foreground">Physiotherapist</p>
            <p
              className={`truncate text-sm font-medium ${physio ? 'text-card-foreground' : 'text-muted-foreground'}`}
            >
              {physio?.name || '---'}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-muted">
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted-foreground">Date</p>
            <p
              className={`text-sm font-medium ${date ? 'text-card-foreground' : 'text-muted-foreground'}`}
            >
              {date ? formatDate(date) : '---'}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-muted">
            <Clock className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted-foreground">Time</p>
            <p
              className={`text-sm font-medium ${time ? 'text-card-foreground' : 'text-muted-foreground'}`}
            >
              {time || '---'}
            </p>
          </div>
        </div>

        <div className="border-t border-border" />

        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Total</p>
          <p className="text-lg font-bold text-card-foreground">{priceDisplay}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={onContinue}
        disabled={!canContinue || isLoading}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? 'Processing...' : buttonLabel}
        {!isLoading && <ArrowRight className="h-4 w-4" />}
      </button>
    </div>
  );
}
