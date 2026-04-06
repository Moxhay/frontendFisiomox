'use client';

import { useState } from 'react';
import { Pencil } from 'lucide-react';
import { useUpdatePhysioPrice } from '@/hooks/usePhysios';
import { formatCurrency } from '@/lib/format';

interface PriceEditorProps {
  userId: string;
  currentPrice: number | null;
  onPriceUpdated: (newPrice: number) => void;
}

export function PriceEditor({ userId, currentPrice, onPriceUpdated }: PriceEditorProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [price, setPrice] = useState(currentPrice ? (currentPrice / 100).toString() : '');
  const [error, setError] = useState<string | null>(null);

  const updateMutation = useUpdatePhysioPrice();

  const handleSave = async () => {
    const priceInCents = Math.round(parseFloat(price) * 100);

    if (isNaN(priceInCents) || priceInCents < 1) {
      setError('Invalid price');
      return;
    }

    setError(null);

    try {
      const result = await updateMutation.mutateAsync({
        id: userId,
        pricePerSession: priceInCents,
      });
      onPriceUpdated(result.pricePerSession);
      setIsEditing(false);
    } catch (err) {
      setError((err as Error).message || 'Failed to update price');
    }
  };

  const handleCancel = () => {
    setPrice(currentPrice ? (currentPrice / 100).toString() : '');
    setError(null);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  if (isEditing) {
    return (
      <div className="flex items-center gap-2">
        <div className="relative">
          <input
            type="text"
            inputMode="decimal"
            value={price}
            onChange={(e) => setPrice(e.target.value.replace(/[^0-9.,]/g, ''))}
            onKeyDown={handleKeyDown}
            className="w-24 rounded-md border border-border bg-background px-2 py-1 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            autoFocus
            disabled={updateMutation.isPending}
          />
          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
            &euro;
          </span>
        </div>
        <button
          onClick={handleSave}
          disabled={updateMutation.isPending}
          className="rounded-md bg-primary px-2 py-1 text-xs font-medium text-white hover:bg-primary-hover disabled:opacity-50"
        >
          {updateMutation.isPending ? '...' : 'Save'}
        </button>
        <button
          onClick={handleCancel}
          disabled={updateMutation.isPending}
          className="rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-muted/80 disabled:opacity-50"
        >
          Cancel
        </button>
        {error && <span className="text-xs text-accent">{error}</span>}
      </div>
    );
  }

  return (
    <button
      onClick={() => setIsEditing(true)}
      className="group flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-sm text-card-foreground transition-colors hover:bg-muted/80"
    >
      <span>{currentPrice ? formatCurrency(currentPrice) : '0,00'}/session</span>
      <Pencil className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
    </button>
  );
}
