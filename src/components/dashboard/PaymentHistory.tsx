'use client';

import { useState } from 'react';
import {
  CreditCard,
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type { PaymentStatus } from '@/types/appointment';
import { usePayments, usePaymentStats } from '@/hooks/usePayments';
import { formatCurrency } from '@/lib/format';

interface PaymentHistoryProps {
  userRole: 'PATIENT' | 'PHYSIO';
}

const statusConfig: Record<
  PaymentStatus,
  { icon: typeof CheckCircle; bgColor: string; textColor: string; label: string }
> = {
  SUCCEEDED: {
    icon: CheckCircle,
    bgColor: 'bg-success-light',
    textColor: 'text-success',
    label: 'Paid',
  },
  PENDING: { icon: Clock, bgColor: 'bg-warning-light', textColor: 'text-warning', label: 'Pending' },
  FAILED: { icon: XCircle, bgColor: 'bg-accent-light', textColor: 'text-accent', label: 'Failed' },
  REFUNDED: {
    icon: RefreshCw,
    bgColor: 'bg-primary-light',
    textColor: 'text-primary',
    label: 'Refunded',
  },
};

export function PaymentHistory({ userRole }: PaymentHistoryProps) {
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = usePayments(page);
  const { data: stats } = usePaymentStats();

  const payments = data?.data ?? [];
  const pagination = data?.pagination;
  const totalRevenue = stats?.totalRevenue ?? 0;

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <div className="rounded-lg border border-border bg-card p-6">
        <p className="text-muted-foreground">Loading payments...</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <div className="mb-6 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-light">
            <CreditCard className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-card-foreground">Payment History</h2>
            <p className="text-sm text-muted-foreground">
              {userRole === 'PHYSIO' ? 'Your earnings' : 'Your transactions'}
            </p>
          </div>
        </div>
        {payments.length > 0 && (
          <div className="text-right">
            <p className="text-sm text-muted-foreground">
              {userRole === 'PHYSIO' ? 'Total Earnings' : 'Total Spent'}
            </p>
            <p className="text-xl font-semibold text-card-foreground">
              {formatCurrency(totalRevenue)}
            </p>
          </div>
        )}
      </div>

      {error && (
        <div className="mb-4 rounded-md bg-accent-light p-3 text-sm text-accent">
          {error.message}
        </div>
      )}

      {payments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <CreditCard className="h-6 w-6 text-muted-foreground" />
          </div>
          <p className="mt-4 text-sm font-medium text-card-foreground">No payments yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Your payment history will appear here
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {payments.map((payment) => {
            const status = statusConfig[payment.status];
            const StatusIcon = status.icon;
            const otherParty =
              userRole === 'PATIENT' ? payment.appointment.physio : payment.appointment.patient;

            return (
              <div
                key={payment.id}
                className="flex items-center justify-between rounded-lg border border-border bg-background p-3"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full ${status.bgColor}`}
                  >
                    <StatusIcon className={`h-4 w-4 ${status.textColor}`} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-card-foreground">{otherParty.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(payment.appointment.dateTime)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={`text-sm font-semibold ${userRole === 'PATIENT' ? 'text-accent' : 'text-success'}`}
                  >
                    {userRole === 'PATIENT' ? '-' : '+'}
                    {formatCurrency(payment.amount)}
                  </p>
                  <p className={`text-xs ${status.textColor}`}>{status.label}</p>
                </div>
              </div>
            );
          })}

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-border pt-4">
              <button
                onClick={() => setPage((p) => p - 1)}
                disabled={page === 1}
                className="flex items-center gap-1 rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-muted disabled:opacity-30"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              <span className="text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= pagination.totalPages}
                className="flex items-center gap-1 rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-muted disabled:opacity-30"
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
