'use client';

import { Elements } from '@stripe/react-stripe-js';
import { loadStripe, type Stripe } from '@stripe/stripe-js';
import { useState, useEffect, type ReactNode } from 'react';

let stripePromise: Promise<Stripe | null> | null = null;

function getStripe() {
  if (!stripePromise && typeof window !== 'undefined') {
    stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);
  }
  return stripePromise;
}

interface StripeProviderProps {
  children: ReactNode;
}

export function StripeProvider({ children }: StripeProviderProps) {
  const [stripe, setStripe] = useState<Stripe | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStripeInstance = async () => {
      const stripeInstance = await getStripe();
      setStripe(stripeInstance);
      setLoading(false);
    };
    loadStripeInstance();
  }, []);

  if (loading || !stripe) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-muted-foreground">Loading payment form...</div>
      </div>
    );
  }

  return <Elements stripe={stripe}>{children}</Elements>;
}
