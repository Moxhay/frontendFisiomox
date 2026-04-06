'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, CalendarPlus, User, Calendar, CreditCard } from 'lucide-react';
import { MonthlyCalendar } from '@/components/booking/MonthlyCalendar';
import { PhysioCard } from '@/components/booking/PhysioCard';
import { BookingSummary } from '@/components/booking/BookingSummary';
import { StripeProvider } from '@/components/payment/StripeProvider';
import { PaymentForm } from '@/components/payment/PaymentForm';
import {
  useInvalidateAppointments,
  useReserveAppointment,
  usePayAppointment,
  useDeleteAppointment,
} from '@/hooks/useAppointments';
import { useSuspensePhysios } from '@/hooks/usePhysios';
import { formatCurrency } from '@/lib/format';
import type { Physio } from '@/types/appointment';

type Step = 'select-physio' | 'select-slot' | 'confirm';

const STEPS: { id: Step; label: string; icon: typeof User }[] = [
  { id: 'select-physio', label: 'Physio', icon: User },
  { id: 'select-slot', label: 'Date & Time', icon: Calendar },
  { id: 'confirm', label: 'Confirm', icon: CreditCard },
];

export function BookingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const invalidateAppointments = useInvalidateAppointments();
  const { data: physios } = useSuspensePhysios();
  const reserveMutation = useReserveAppointment();
  const payMutation = usePayAppointment();
  const deleteMutation = useDeleteAppointment();

  const [step, setStep] = useState<Step>('select-physio');
  const [selectedPhysio, setSelectedPhysio] = useState<Physio | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isPaymentProcessing, setIsPaymentProcessing] = useState(false);
  const [submitPayment, setSubmitPayment] = useState<(() => void) | null>(null);

  // Auto-select physio from URL param
  useEffect(() => {
    const physioId = searchParams.get('physio');
    if (physioId && physios.length > 0 && !selectedPhysio) {
      const physio = physios.find((p) => p.id === physioId);
      if (physio) {
        setSelectedPhysio(physio);
        setStep('select-slot');
      }
    }
  }, [searchParams, physios, selectedPhysio]);

  const currentStepIndex = STEPS.findIndex((s) => s.id === step);

  const handleSelectPhysio = (physio: Physio) => {
    setSelectedPhysio(physio);
  };

  const handleSelectSlot = (date: string, time: string) => {
    setSelectedDate(date);
    setSelectedTime(time);
  };

  const handleContinue = () => {
    if (step === 'select-physio' && selectedPhysio) {
      setStep('select-slot');
    } else if (step === 'select-slot' && selectedDate && selectedTime) {
      setStep('confirm');
    }
  };

  const handleBack = () => {
    if (step === 'select-slot') {
      setStep('select-physio');
      setSelectedDate(null);
      setSelectedTime(null);
    } else if (step === 'confirm') {
      setStep('select-slot');
    }
  };

  const handlePayment = async (paymentMethodId: string) => {
    if (!selectedPhysio || !selectedDate || !selectedTime) {
      return { requiresAction: false };
    }

    setError(null);

    const dateTime = `${selectedDate}T${selectedTime}:00`;

    const reserveResult = await reserveMutation.mutateAsync({
      physioId: selectedPhysio.id,
      dateTime,
      notes: notes || undefined,
    });

    const appointmentId = reserveResult.appointmentId;

    try {
      const payResult = await payMutation.mutateAsync({
        appointmentId,
        paymentMethodId,
      });

      const { status, clientSecret } = payResult;

      if (status === 'failed') {
        await deleteMutation.mutateAsync(appointmentId);
        throw new Error('Payment failed');
      }

      return {
        requiresAction: status === 'requires_action',
        clientSecret,
      };
    } catch (err) {
      await deleteMutation.mutateAsync(appointmentId);
      throw err;
    }
  };

  const handlePaymentSuccess = () => {
    invalidateAppointments();
    router.push('/dashboard/patient?booking=success');
  };

  const formatDateDisplay = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/dashboard/patient"
          className="flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-light">
            <CalendarPlus className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-foreground">Book Appointment</h1>
            <p className="text-sm text-muted-foreground">Schedule your session</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-2">
        {STEPS.map((s, index) => (
          <div key={s.id} className="flex items-center">
            <div
              className={`
                flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors
                ${
                  index <= currentStepIndex
                    ? 'bg-primary text-white'
                    : 'bg-muted text-muted-foreground'
                }
              `}
            >
              {index + 1}
            </div>
            {index < STEPS.length - 1 && (
              <div
                className={`mx-2 h-0.5 w-8 transition-colors ${
                  index < currentStepIndex ? 'bg-primary' : 'bg-muted'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {error && (
        <div className="rounded-lg border border-accent/20 bg-accent-light p-4 text-sm text-accent">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="rounded-lg border border-border bg-card p-4 2xl:p-6">
          {/* Step 1: Select Physio */}
          {step === 'select-physio' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold text-card-foreground">
                  Choose your physiotherapist
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Select a professional for your session
                </p>
              </div>

              {physios.length === 0 ? (
                <div className="rounded-lg bg-muted/50 py-12 text-center">
                  <p className="text-sm font-medium text-card-foreground">
                    No physiotherapists available
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">Please try again later</p>
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {physios.map((physio) => (
                    <PhysioCard
                      key={physio.id}
                      physio={physio}
                      isSelected={selectedPhysio?.id === physio.id}
                      onSelect={handleSelectPhysio}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Step 2: Select Date & Time */}
          {step === 'select-slot' && selectedPhysio && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-card-foreground">
                    When would you like to come?
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Select a date and time for your appointment
                  </p>
                </div>
                <button
                  onClick={handleBack}
                  className="text-sm font-medium text-primary hover:underline"
                >
                  Change physio
                </button>
              </div>

              <MonthlyCalendar
                physioId={selectedPhysio.id}
                physioName={selectedPhysio.name}
                workSchedules={selectedPhysio.workSchedules || []}
                selectedTime={selectedTime}
                onSelectSlot={handleSelectSlot}
              />
            </div>
          )}

          {/* Step 3: Confirm & Pay */}
          {step === 'confirm' && selectedPhysio && selectedDate && selectedTime && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-card-foreground">
                    Confirm your appointment
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Review details and complete payment
                  </p>
                </div>
                <button
                  onClick={handleBack}
                  className="text-sm font-medium text-primary hover:underline"
                >
                  Change time
                </button>
              </div>

              <div className="flex items-center gap-4 rounded-lg border border-primary/20 bg-primary-light p-4">
                <div className="flex h-16 w-16 flex-col items-center justify-center rounded-lg bg-white text-center">
                  <span className="text-2xl font-bold text-primary">
                    {new Date(selectedDate).getDate()}
                  </span>
                  <span className="text-xs font-medium uppercase text-primary">
                    {new Date(selectedDate).toLocaleDateString('en-US', { month: 'short' })}
                  </span>
                </div>
                <div>
                  <p className="font-semibold text-primary">{selectedPhysio.name}</p>
                  <p className="text-sm text-primary/80">{formatDateDisplay(selectedDate)}</p>
                  <p className="text-sm text-primary/80">
                    {selectedTime} - {parseInt(selectedTime.split(':')[0]) + 1}:00
                  </p>
                </div>
              </div>

              <div>
                <label htmlFor="notes" className="block text-sm font-medium text-card-foreground">
                  Notes for your therapist (optional)
                </label>
                <textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="mt-2 block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="Any information about your condition or preferences..."
                />
              </div>

              <div className="border-t border-border pt-6">
                <h3 className="mb-4 text-base font-semibold text-card-foreground">Payment</h3>

                <StripeProvider>
                  <PaymentForm
                    amount={selectedPhysio.pricePerSession || 0}
                    onSubmit={handlePayment}
                    onSuccess={handlePaymentSuccess}
                    hideButton
                    onProcessingChange={setIsPaymentProcessing}
                    onReady={(submit) => setSubmitPayment(() => submit)}
                  />
                </StripeProvider>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Summary - Desktop */}
        <div className="hidden lg:block">
          <div className="sticky top-6">
            <BookingSummary
              physio={selectedPhysio}
              date={selectedDate}
              time={selectedTime}
              canContinue={
                (step === 'select-physio' && !!selectedPhysio) ||
                (step === 'select-slot' && !!selectedDate && !!selectedTime) ||
                (step === 'confirm' && !!submitPayment)
              }
              onContinue={step === 'confirm' ? submitPayment ?? undefined : handleContinue}
              buttonLabel={
                step === 'select-slot'
                  ? 'Continue to payment'
                  : step === 'confirm'
                    ? `Pay ${formatCurrency(selectedPhysio?.pricePerSession || 0)}`
                    : 'Continue'
              }
              isLoading={isPaymentProcessing}
            />
          </div>
        </div>

        <div className="fixed inset-x-0 bottom-0 border-t border-border bg-card p-4 lg:hidden">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Total</p>
              <p className="text-lg font-bold text-card-foreground">
                {selectedPhysio ? formatCurrency(selectedPhysio.pricePerSession || 0) : '---'}
              </p>
            </div>
            {step === 'confirm' ? (
              <button
                onClick={submitPayment ?? undefined}
                disabled={isPaymentProcessing || !submitPayment}
                className="rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
              >
                {isPaymentProcessing ? 'Processing...' : `Pay ${formatCurrency(selectedPhysio?.pricePerSession || 0)}`}
              </button>
            ) : (
              <button
                onClick={handleContinue}
                disabled={
                  (step === 'select-physio' && !selectedPhysio) ||
                  (step === 'select-slot' && (!selectedDate || !selectedTime))
                }
                className="rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
              >
                Continue
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="h-24 lg:hidden" />
    </div>
  );
}
