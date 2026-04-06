'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

interface PaymentResult {
  requiresAction?: boolean;
  clientSecret?: string;
}

interface PaymentFormProps {
  amount: number;
  onSubmit: (paymentMethodId: string) => Promise<PaymentResult>;
  onSuccess: () => void;
  hideButton?: boolean;
  onProcessingChange?: (processing: boolean) => void;
  onReady?: (submit: () => void) => void;
}

export function PaymentForm({
  amount,
  onSubmit,
  onSuccess,
  hideButton,
  onProcessingChange,
  onReady,
}: PaymentFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const updateProcessing = (value: boolean) => {
    setProcessing(value);
    onProcessingChange?.(value);
  };

  const triggerSubmit = useCallback(() => {
    formRef.current?.requestSubmit();
  }, []);

  useEffect(() => {
    if (stripe && elements && onReady) {
      onReady(triggerSubmit);
    }
  }, [stripe, elements, onReady, triggerSubmit]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!stripe || !elements) return;

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) return;

    updateProcessing(true);

    const { error: stripeError, paymentMethod } = await stripe.createPaymentMethod({
      type: 'card',
      card: cardElement,
    });

    if (stripeError) {
      setError(stripeError.message || 'Error processing card');
      updateProcessing(false);
      return;
    }

    try {
      const result = await onSubmit(paymentMethod.id);

      if (result.requiresAction && result.clientSecret) {
        const { error: confirmError } = await stripe.confirmCardPayment(result.clientSecret);

        if (confirmError) {
          setError(confirmError.message || '3D Secure authentication failed');
          updateProcessing(false);
          return;
        }
      }

      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed');
      updateProcessing(false);
    }
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">Card details</label>
        <div className="rounded-md border border-border p-3 bg-card">
          <CardElement
            options={{
              style: {
                base: {
                  fontSize: '16px',
                  color: '#18181b',
                  '::placeholder': { color: '#a1a1aa' },
                },
                invalid: { color: '#dc2626' },
              },
            }}
          />
        </div>
      </div>

      {error && <div className="rounded-md bg-accent-light p-3 text-sm text-accent">{error}</div>}

      {!hideButton && (
        <button
          type="submit"
          disabled={!stripe || processing}
          className="w-full rounded-md bg-primary px-4 py-3 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50"
        >
          {processing ? 'Processing...' : `Pay ${(amount / 100).toFixed(2)}€`}
        </button>
      )}

      {process.env.NEXT_PUBLIC_SHOW_TEST_CARDS === 'true' && <TestCardLegend />}
    </form>
  );
}

function TestCardLegend() {
  return (
    <div className="rounded-md border border-warning/30 bg-warning-light p-3">
      <p className="mb-2 text-xs font-medium text-warning">Test Cards (Stripe Test Mode)</p>
      <div className="space-y-1 text-xs text-warning">
        <div className="flex justify-between">
          <span>Success:</span>
          <code className="font-mono">4242 4242 4242 4242</code>
        </div>
        <div className="flex justify-between">
          <span>Decline:</span>
          <code className="font-mono">4000 0000 0000 0002</code>
        </div>
        <div className="flex justify-between">
          <span>3D Secure:</span>
          <code className="font-mono">4000 0025 0000 3155</code>
        </div>
        <p className="mt-2 text-warning/80">Use any future date and any CVC</p>
      </div>
    </div>
  );
}
