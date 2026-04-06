'use client';

import { useState } from 'react';
import {
  XCircle,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import { usePaymentExceptions } from '@/hooks/usePayments';
import { formatCurrency } from '@/lib/format';

export function PaymentExceptions() {
  const [page, setPage] = useState(1);
  const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM

  const { data, isLoading, isFetching } = usePaymentExceptions(currentMonth, page);
  const exceptions = data?.data ?? [];
  const pagination = data?.pagination;
  const isLoadingMore = isFetching && !isLoading;

  return (
    <div className="rounded-lg border border-border bg-card p-4 2xl:p-6">
      <div className="flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 text-muted-foreground" />
        <h3 className="text-lg font-semibold text-card-foreground 2xl:text-xl">Exceptions</h3>
        {isLoadingMore && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
      </div>
      <p className="mt-1 text-xs text-muted-foreground">Cancellations and refunds this month</p>

      {isLoading ? (
        <div className="mt-4 flex h-32 items-center justify-center text-muted-foreground">
          Loading...
        </div>
      ) : exceptions.length === 0 ? (
        <div className="mt-4 flex h-32 flex-col items-center justify-center text-muted-foreground">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-light">
            <span className="text-lg text-primary">✓</span>
          </div>
          <p className="mt-2 text-sm">No exceptions this month</p>
        </div>
      ) : (
        <div className="mt-4 space-y-2 2xl:mt-6 2xl:space-y-3">
          {exceptions.map((payment) => {
            const date = new Date(payment.appointment.dateTime);
            const isCancelled = payment.appointment.status === 'CANCELLED';
            const isRefunded = payment.status === 'REFUNDED' || isCancelled;
            const isFailed = payment.status === 'FAILED';

            return (
              <div
                key={payment.id}
                className="flex items-center justify-between rounded-lg bg-muted px-3 py-2 2xl:px-4 2xl:py-3"
              >
                <div className="flex items-center gap-3">
                  {isFailed ? (
                    <XCircle className="h-4 w-4 text-accent" />
                  ) : (
                    <RotateCcw className="h-4 w-4 text-muted-foreground" />
                  )}
                  <div>
                    <p className="text-sm font-medium text-card-foreground 2xl:text-base">
                      {payment.appointment.patient.name}
                    </p>
                    <p className="text-xs text-muted-foreground 2xl:text-sm">
                      {date.toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                      {' · '}
                      {isCancelled ? 'Cancelled' : isRefunded ? 'Refunded' : 'Failed'}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-sm font-medium 2xl:text-base ${
                    isFailed ? 'text-accent' : 'text-muted-foreground'
                  }`}
                >
                  {isRefunded ? '-' : ''}
                  {formatCurrency(payment.amount)}
                </span>
              </div>
            );
          })}

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => setPage((p) => p - 1)}
                disabled={page === 1}
                className="flex items-center gap-1 rounded-md px-2 py-1 text-sm text-muted-foreground hover:bg-muted disabled:opacity-30 disabled:hover:bg-transparent"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </button>
              <span className="text-xs text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= pagination.totalPages}
                className="flex items-center gap-1 rounded-md px-2 py-1 text-sm text-muted-foreground hover:bg-muted disabled:opacity-30 disabled:hover:bg-transparent"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Keep old export for backwards compatibility if needed elsewhere
export { PaymentExceptions as MonthlyPayments };
