import { Banknote } from 'lucide-react';
import { StatsChart } from '@/components/dashboard/StatsChart';
import { PaymentExceptions } from '@/components/dashboard/MonthlyPayments';
import { StatsCards } from '@/components/dashboard/StatsCards';

export default function EarningsPage() {
  return (
    <div className="space-y-6 2xl:space-y-8">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-light">
          <Banknote className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-foreground">Earnings</h1>
          <p className="text-sm text-muted-foreground">Track your revenue and performance</p>
        </div>
      </div>

      <StatsCards />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px] 2xl:gap-8">
        <StatsChart />
        <PaymentExceptions />
      </div>
    </div>
  );
}
