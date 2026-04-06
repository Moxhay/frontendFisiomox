import { useQuery, useSuspenseQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { toast } from 'sonner';
import { apiAppointments } from '@/lib/api';
import type {
  Appointment,
  ReserveAppointmentRequest,
  PayAppointmentRequest,
  TimeSlot,
} from '@/types/appointment';

export const appointmentKeys = {
  all: ['appointments'] as const,
  week: (startDate: string) => [...appointmentKeys.all, 'week', startDate] as const,
  stats: (period: 'week' | 'month') => [...appointmentKeys.all, 'stats', period] as const,
  compareStats: () => [...appointmentKeys.all, 'compare-stats'] as const,
  slots: (physioId: string, startDate: string) =>
    [...appointmentKeys.all, 'slots', physioId, startDate] as const,
};

export function useInvalidateAppointments() {
  const queryClient = useQueryClient();

  return useCallback(() => {
    queryClient.invalidateQueries({ queryKey: appointmentKeys.all });
    queryClient.invalidateQueries({ queryKey: ['payments'] });
  }, [queryClient]);
}

export function useWeekAppointments(startDate: string) {
  return useQuery({
    queryKey: appointmentKeys.week(startDate),
    queryFn: async () => {
      const response = await apiAppointments.getWeek(startDate);
      if (response.error) throw new Error(response.error.message);
      return response.data!;
    },
  });
}

export function useAppointmentStats(period: 'week' | 'month') {
  return useQuery({
    queryKey: appointmentKeys.stats(period),
    queryFn: async () => {
      const response = await apiAppointments.getStats(period);
      if (response.error) throw new Error(response.error.message);
      return response.data!;
    },
  });
}

export function useCompareStats() {
  return useQuery({
    queryKey: appointmentKeys.compareStats(),
    queryFn: async () => {
      const response = await apiAppointments.getCompareStats();
      if (response.error) throw new Error(response.error.message);
      return response.data!;
    },
  });
}

export function useCancelAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiAppointments.cancel(id),
    onMutate: async (id) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: appointmentKeys.all });

      // Snapshot previous values
      const previousQueries = queryClient.getQueriesData<Appointment[]>({
        queryKey: appointmentKeys.all,
      });

      // Optimistically update all appointment caches (only if data is an array)
      queryClient.setQueriesData<Appointment[]>({ queryKey: appointmentKeys.all }, (old) =>
        Array.isArray(old)
          ? old.map((apt) => (apt.id === id ? { ...apt, status: 'CANCELLED' as const } : apt))
          : old
      );

      return { previousQueries };
    },
    onError: (_err, _id, context) => {
      // Rollback on error
      if (context?.previousQueries) {
        context.previousQueries.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data);
        });
      }
      toast.error('Failed to cancel appointment');
    },
    onSettled: () => {
      // Invalidate all appointment queries to ensure consistency
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all });
    },
  });
}

export function useWeekSlots(physioId: string, startDate: string) {
  return useQuery({
    queryKey: appointmentKeys.slots(physioId, startDate),
    queryFn: async () => {
      const response = await apiAppointments.getWeekSlots(physioId, startDate);
      if (response.error) throw new Error(response.error.message);
      return (response.data ?? {}) as Record<string, TimeSlot[]>;
    },
    enabled: !!physioId && !!startDate,
  });
}

export function useAllAppointments(page: number) {
  return useQuery({
    queryKey: [...appointmentKeys.all, 'paginated', page],
    queryFn: async () => {
      const response = await apiAppointments.getAll(page);
      if (response.error) throw new Error(response.error.message);
      return {
        data: response.data ?? [],
        pagination: response.pagination!,
      };
    },
  });
}

export function useSuspenseAllAppointments(page: number) {
  return useSuspenseQuery({
    queryKey: [...appointmentKeys.all, 'paginated', page],
    queryFn: async () => {
      const response = await apiAppointments.getAll(page);
      if (response.error) throw new Error(response.error.message);
      return {
        data: response.data ?? [],
        pagination: response.pagination!,
      };
    },
  });
}

export function useReserveAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: ReserveAppointmentRequest) => {
      const response = await apiAppointments.reserve(data);
      if (response.error)
        throw new Error(response.error.message || 'Failed to reserve appointment');
      return response.data!;
    },
    onSuccess: () => {
      // Invalidate slots to reflect the reserved slot is no longer available
      queryClient.invalidateQueries({ queryKey: [...appointmentKeys.all, 'slots'] });
    },
  });
}

export function usePayAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: PayAppointmentRequest) => {
      const response = await apiAppointments.pay(data);
      if (response.error) throw new Error(response.error.message || 'Payment failed');
      return response.data!;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all });
      queryClient.invalidateQueries({ queryKey: ['payments'] });
    },
  });
}

export function useDeleteAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiAppointments.delete(id);
      if (response.error) throw new Error(response.error.message);
      return response.data!;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all });
    },
  });
}
