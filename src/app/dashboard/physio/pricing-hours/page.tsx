'use client';

import { useState } from 'react';
import { Settings } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { WorkScheduleManager } from '@/components/dashboard/WorkScheduleManager';
import { ScheduleExceptionsManager } from '@/components/dashboard/ScheduleExceptionsManager';
import { PriceEditor } from '@/components/dashboard/PriceEditor';

export default function SettingsPage() {
  const { user } = useAuth();
  const [currentPrice, setCurrentPrice] = useState(user?.pricePerSession ?? null);

  return (
    <div className="space-y-6 2xl:space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-light">
            <Settings className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-foreground">Settings</h1>
            <p className="text-sm text-muted-foreground">Configure your pricing and availability</p>
          </div>
        </div>
        {user && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Session price:</span>
            <PriceEditor
              userId={user.id}
              currentPrice={currentPrice}
              onPriceUpdated={setCurrentPrice}
            />
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2 2xl:gap-8">
        <WorkScheduleManager />
        <ScheduleExceptionsManager />
      </div>
    </div>
  );
}
