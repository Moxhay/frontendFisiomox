import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiScheduleExceptions } from '@/lib/api';
import type { ScheduleException, CreateScheduleExceptionRequest } from '@/types/appointment';

export const scheduleExceptionKeys = {
  all: ['scheduleExceptions'] as const,
};

export function useScheduleExceptions() {
  return useQuery({
    queryKey: scheduleExceptionKeys.all,
    queryFn: async () => {
      const response = await apiScheduleExceptions.getAll();
      if (response.error) throw new Error(response.error.message);
      return response.data ?? [];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useCreateScheduleException() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateScheduleExceptionRequest) => {
      const response = await apiScheduleExceptions.create(data);
      if (response.error) {
        const error = new Error(response.error.message || 'Failed to create exception') as Error & {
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
      queryClient.setQueryData<ScheduleException[]>(scheduleExceptionKeys.all, (old) => [
        ...(old ?? []),
        data.exception,
      ]);
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
    onError: (error: Error & { errorCode?: number }) => {
      if (error.errorCode !== 409) {
        toast.error(error.message || 'Failed to create exception');
      }
    },
  });
}

export function useDeleteScheduleException() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiScheduleExceptions.delete(id);
      if (response.error) throw new Error(response.error.message);
      return id;
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: scheduleExceptionKeys.all });

      const previousExceptions = queryClient.getQueryData<ScheduleException[]>(
        scheduleExceptionKeys.all
      );

      queryClient.setQueryData<ScheduleException[]>(scheduleExceptionKeys.all, (old) =>
        old?.filter((e) => e.id !== id)
      );

      return { previousExceptions };
    },
    onError: (_err, _id, context) => {
      if (context?.previousExceptions) {
        queryClient.setQueryData(scheduleExceptionKeys.all, context.previousExceptions);
      }
      toast.error('Failed to delete exception');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: scheduleExceptionKeys.all });
    },
  });
}
