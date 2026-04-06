import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiWorkSchedule } from '@/lib/api';
import type { WorkSchedule, UpdateWorkScheduleRequest } from '@/types/auth';

export const workScheduleKeys = {
  all: ['workSchedule'] as const,
};

export function useWorkSchedule() {
  return useQuery({
    queryKey: workScheduleKeys.all,
    queryFn: async () => {
      const response = await apiWorkSchedule.get();
      if (response.error) throw new Error(response.error.message);
      return response.data ?? [];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useUpdateWorkSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateWorkScheduleRequest) => {
      const response = await apiWorkSchedule.update(data);
      if (response.error) {
        const error = new Error(response.error.message || 'Failed to update schedule') as Error & {
          errorCode?: number;
          details?: { conflictingAppointments?: unknown[] };
        };
        error.errorCode = response.error.errorCode;
        error.details = response.error.details;
        throw error;
      }
      return response.data!;
    },
    onSuccess: (data) => {
      queryClient.setQueryData<WorkSchedule[]>(workScheduleKeys.all, data.schedules);
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
    onError: (error: Error & { errorCode?: number }) => {
      if (error.errorCode !== 409) {
        toast.error(error.message || 'Failed to update schedule');
      }
    },
  });
}
