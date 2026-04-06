'use client';

import { User, Check, Clock } from 'lucide-react';
import type { Physio } from '@/types/appointment';
import { formatCurrency } from '@/lib/format';

interface PhysioCardProps {
  physio: Physio;
  isSelected?: boolean;
  onSelect: (physio: Physio) => void;
}

export function PhysioCard({ physio, isSelected, onSelect }: PhysioCardProps) {
  const priceDisplay = physio.pricePerSession
    ? formatCurrency(physio.pricePerSession)
    : 'Price not set';

  const workingDays =
    physio.workSchedules
      ?.map((ws) => {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        return days[ws.dayOfWeek];
      })
      .join(', ') || 'Schedule not set';

  return (
    <button
      onClick={() => onSelect(physio)}
      className={`
        group relative rounded-lg border p-4 text-left transition-all
        ${
          isSelected
            ? 'border-primary bg-primary-light ring-2 ring-primary'
            : 'border-border bg-card hover:border-primary hover:shadow-sm'
        }
      `}
    >
      {isSelected && (
        <div className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary">
          <Check className="h-3 w-3 text-white" />
        </div>
      )}

      <div className="flex items-center gap-4">
        {/* Avatar - centered */}
        <div
          className={`
          flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full
          ${isSelected ? 'bg-primary/20' : 'bg-muted'}
        `}
        >
          <User className={`h-8 w-8 ${isSelected ? 'text-primary' : 'text-muted-foreground'}`} />
        </div>

        {/* Info - left aligned, grows */}
        <div className="min-w-0 flex-1">
          <h3 className={`font-medium ${isSelected ? 'text-primary' : 'text-card-foreground'}`}>
            {physio.name}
          </h3>
          <p className="truncate text-xs text-muted-foreground">{physio.email}</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            {workingDays}
          </p>
        </div>

        {/* Price - centered */}
        <div className="flex-shrink-0">
          <span
            className={`text-base font-bold ${isSelected ? 'text-primary' : 'text-card-foreground'}`}
          >
            {priceDisplay}
          </span>
        </div>
      </div>
    </button>
  );
}
