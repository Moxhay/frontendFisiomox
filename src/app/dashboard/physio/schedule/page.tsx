'use client';

import { useState, useCallback } from 'react';
import { Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { useCancelAppointment } from '@/hooks/useAppointments';
import { PhysioCalendar } from '@/components/dashboard/PhysioCalendar';
import { TodayPanel } from '@/components/dashboard/TodayPanel';
import { AppointmentModal } from '@/components/dashboard/AppointmentModal';
import type { Appointment } from '@/types/appointment';

export default function SchedulePage() {
  const [weekAppointments, setWeekAppointments] = useState<Appointment[]>([]);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const cancelMutation = useCancelAppointment();

  const handleAppointmentsLoaded = useCallback((appointments: Appointment[]) => {
    setWeekAppointments(appointments);
  }, []);

  const handleSelectAppointment = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedAppointment(null);
  };

  const handleCancelAppointment = async (id: string) => {
    try {
      const response = await cancelMutation.mutateAsync(id);
      if (response.error) {
        toast.error(response.error.message || 'Failed to cancel appointment');
      } else {
        toast.success('Appointment cancelled successfully');
        handleCloseModal();
      }
    } catch {
      // Error toast handled by mutation onError
    }
  };

  return (
    <div className="flex flex-col gap-6 h-[calc(100vh-7rem)]">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-light">
          <Calendar className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-foreground">Schedule</h1>
          <p className="text-sm text-muted-foreground">Manage your weekly appointments</p>
        </div>
      </div>

      {/* Main Content: Calendar + Today Panel */}
      <div className="flex-1 grid gap-6 lg:grid-cols-[1fr_280px] min-h-0">
        <PhysioCalendar
          onSelectAppointment={handleSelectAppointment}
          onAppointmentsLoaded={handleAppointmentsLoaded}
        />

        {/* Today Panel - Hidden on mobile, visible on lg+ */}
        <div className="hidden lg:block">
          <TodayPanel
            appointments={weekAppointments}
            onSelectAppointment={handleSelectAppointment}
          />
        </div>
      </div>

      <AppointmentModal
        appointment={selectedAppointment}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onCancel={handleCancelAppointment}
        isCancelling={cancelMutation.isPending}
        userRole="PHYSIO"
      />
    </div>
  );
}
