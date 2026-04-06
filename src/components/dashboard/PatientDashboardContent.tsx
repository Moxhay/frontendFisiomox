'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Plus, ChevronRight } from 'lucide-react';
import { PhysioCard } from '@/components/booking/PhysioCard';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useAuth } from '@/hooks/useAuth';
import { useSuspenseAllAppointments, useCancelAppointment } from '@/hooks/useAppointments';
import { useSuspensePhysios } from '@/hooks/usePhysios';
import { formatCurrency, formatTime, formatRelativeDate, formatMonthYear } from '@/lib/format';

export function PatientDashboardContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [cancelingId, setCancelingId] = useState<string | null>(null);

  const { data } = useSuspenseAllAppointments(1);
  const { data: physios } = useSuspensePhysios();
  const cancelMutation = useCancelAppointment();

  const appointments = data?.data ?? [];

  useEffect(() => {
    if (searchParams.get('booking') === 'success') {
      toast.success('Appointment booked successfully!');
      router.replace('/dashboard/patient');
    }
  }, [searchParams, router]);

  const handleCancelClick = (id: string) => {
    setCancelingId(id);
  };

  const handleCancelConfirm = async () => {
    if (!cancelingId) return;
    await cancelMutation.mutateAsync(cancelingId);
    setCancelingId(null);
  };

  const now = new Date();

  const upcomingAppointments = appointments
    .filter((apt) => new Date(apt.dateTime) > now && apt.status === 'CONFIRMED')
    .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());

  const pastAppointments = appointments
    .filter((apt) => new Date(apt.dateTime) <= now || apt.status === 'CANCELLED')
    .sort((a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime())
    .slice(0, 5);

  const totalSpent = appointments
    .filter((apt) => apt.payment?.status === 'SUCCEEDED')
    .reduce((sum, apt) => sum + (apt.payment?.amount || 0), 0);

  const completedSessions = appointments.filter(
    (apt) => new Date(apt.dateTime) <= now && apt.status === 'CONFIRMED'
  ).length;

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const formatShortDate = (dateTime: string) => {
    return new Date(dateTime).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const groupedByMonth = upcomingAppointments.reduce(
    (acc, apt) => {
      const monthYear = formatMonthYear(apt.dateTime);
      if (!acc[monthYear]) acc[monthYear] = [];
      acc[monthYear].push(apt);
      return acc;
    },
    {} as Record<string, typeof upcomingAppointments>
  );

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-foreground">
          {getGreeting()}, {user?.name?.split(' ')[0]}
        </h1>
        <Link
          href="/dashboard/patient/book"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" />
          New booking
        </Link>
      </div>

      {upcomingAppointments.length > 0 ? (
        <>
          <div className="space-y-6">
            {Object.entries(groupedByMonth).map(([monthYear, monthAppointments]) => (
              <div key={monthYear}>
                <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                  {monthYear}
                </h2>
                <div className="space-y-1">
                  {monthAppointments.map((apt, index) => {
                    const isFirst = index === 0 && monthYear === Object.keys(groupedByMonth)[0];
                    const date = new Date(apt.dateTime);

                    return (
                      <div
                        key={apt.id}
                        className={`group flex items-center gap-4 rounded-lg border p-4 transition-colors ${
                          isFirst
                            ? 'border-primary/30 bg-primary-light/30'
                            : 'border-border bg-card hover:bg-muted/50'
                        }`}
                      >
                        <div className="w-12 flex-shrink-0 text-center">
                          <div
                            className={`text-2xl font-bold ${isFirst ? 'text-primary' : 'text-card-foreground'}`}
                          >
                            {date.getDate()}
                          </div>
                        </div>

                        <div className="flex flex-col items-center self-stretch">
                          <div
                            className={`h-3 w-3 rounded-full ${isFirst ? 'bg-primary' : 'bg-border'}`}
                          />
                          <div
                            className={`flex-1 w-px ${isFirst ? 'bg-primary/30' : 'bg-border'}`}
                          />
                        </div>

                        <div className="flex flex-1 items-center justify-between gap-4">
                          <div>
                            <p
                              className={`font-medium ${isFirst ? 'text-primary' : 'text-card-foreground'}`}
                            >
                              {formatRelativeDate(apt.dateTime)} {formatTime(apt.dateTime)}
                            </p>
                            <p className="text-sm text-muted-foreground">{apt.physio.name}</p>
                          </div>
                          <div className="flex items-center gap-4">
                            <span
                              className={`text-sm font-medium ${isFirst ? 'text-primary' : 'text-card-foreground'}`}
                            >
                              {formatCurrency(apt.payment?.amount || 0)}
                            </span>
                            <button
                              onClick={() => handleCancelClick(apt.id)}
                              className="text-sm text-muted-foreground opacity-0 transition-opacity hover:text-accent group-hover:opacity-100"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {(totalSpent > 0 || completedSessions > 0) && (
            <div className="flex items-center justify-center gap-8 text-sm text-muted-foreground">
              <span>
                Total spent:{' '}
                <strong className="text-card-foreground">{formatCurrency(totalSpent)}</strong>
              </span>
              <span className="text-border">·</span>
              <span>
                <strong className="text-card-foreground">{completedSessions}</strong> sessions
                completed
              </span>
            </div>
          )}

          {pastAppointments.length > 0 && (
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                  History
                </h2>
                <button className="flex items-center gap-1 text-sm text-primary hover:underline">
                  View all
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-1">
                {pastAppointments.map((apt) => (
                  <div
                    key={apt.id}
                    className="flex items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-muted/50"
                  >
                    <div className="flex items-center gap-4">
                      <span className="w-16 text-muted-foreground">
                        {formatShortDate(apt.dateTime)}
                      </span>
                      <span className="text-card-foreground">{apt.physio.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-muted-foreground">
                        {formatCurrency(apt.payment?.amount || 0)}
                      </span>
                      {apt.status === 'CANCELLED' ? (
                        <span className="text-xs text-accent">Cancelled</span>
                      ) : (
                        <span className="text-xs text-success">✓</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        /* Empty State - Show Physios */
        <div className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Book your first session</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Choose a physiotherapist to get started
            </p>
          </div>

          {physios.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {physios.map((physio) => (
                <PhysioCard
                  key={physio.id}
                  physio={physio}
                  onSelect={() => router.push(`/dashboard/patient/book?physio=${physio.id}`)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-border bg-muted/30 py-12 text-center">
              <p className="text-muted-foreground">No physiotherapists available at the moment</p>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        isOpen={cancelingId !== null}
        onClose={() => setCancelingId(null)}
        onConfirm={handleCancelConfirm}
        title="Cancel appointment"
        message="Are you sure you want to cancel this appointment? This action cannot be undone."
        confirmText="Cancel appointment"
        cancelText="Keep it"
        variant="danger"
        isLoading={cancelMutation.isPending}
      />
    </div>
  );
}
