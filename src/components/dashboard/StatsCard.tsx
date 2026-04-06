import type { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  label: string;
  value: string | number;
  suffix?: string;
  icon?: LucideIcon;
  variant?: 'default' | 'primary';
}

export function StatsCard({
  label,
  value,
  suffix,
  icon: Icon,
  variant = 'default',
}: StatsCardProps) {
  const isPrimary = variant === 'primary';

  return (
    <div
      className={`flex items-center justify-between rounded-lg border p-4 ${
        isPrimary ? 'border-primary/20 bg-primary-light/50' : 'border-border bg-card'
      }`}
    >
      <div className="flex items-center gap-3">
        {Icon && (
          <Icon className={`h-5 w-5 ${isPrimary ? 'text-primary' : 'text-muted-foreground'}`} />
        )}
        <span
          className={`text-sm font-medium ${isPrimary ? 'text-primary' : 'text-muted-foreground'}`}
        >
          {label}
        </span>
      </div>
      <div className="text-right">
        <span
          className={`text-xl font-bold ${isPrimary ? 'text-primary' : 'text-card-foreground'}`}
        >
          {value}
        </span>
        {suffix && (
          <span
            className={`ml-1 text-sm ${isPrimary ? 'text-primary/70' : 'text-muted-foreground'}`}
          >
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}
