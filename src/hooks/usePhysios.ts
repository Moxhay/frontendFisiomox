import { useQuery, useSuspenseQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiPhysios } from '@/lib/api';
import type { Physio } from '@/types/appointment';

export const physioKeys = {
  all: ['physios'] as const,
  detail: (id: string) => [...physioKeys.all, id] as const,
};

export function usePhysios() {
  return useQuery({
    queryKey: physioKeys.all,
    queryFn: async () => {
      const response = await apiPhysios.getAll();
      if (response.error) throw new Error(response.error.message);
      return response.data ?? [];
    },
    staleTime: 10 * 60 * 1000, // 10 minutes - physios list rarely changes
  });
}

export function useSuspensePhysios() {
  return useSuspenseQuery({
    queryKey: physioKeys.all,
    queryFn: async () => {
      const response = await apiPhysios.getAll();
      if (response.error) throw new Error(response.error.message);
      return response.data ?? [];
    },
    staleTime: 10 * 60 * 1000,
  });
}

export function usePhysio(id: string) {
  return useQuery({
    queryKey: physioKeys.detail(id),
    queryFn: async () => {
      const response = await apiPhysios.getById(id);
      if (response.error) throw new Error(response.error.message);
      return response.data!;
    },
    staleTime: 10 * 60 * 1000,
    enabled: !!id,
  });
}

export function useUpdatePhysioPrice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, pricePerSession }: { id: string; pricePerSession: number }) => {
      const response = await apiPhysios.updatePrice(id, pricePerSession);
      if (response.error) throw new Error(response.error.message || 'Failed to update price');
      return response.data!;
    },
    onSuccess: (data, { id }) => {
      queryClient.setQueryData<Physio[]>(physioKeys.all, (old) =>
        old?.map((p) => (p.id === id ? { ...p, pricePerSession: data.pricePerSession } : p))
      );
      queryClient.setQueryData<Physio>(physioKeys.detail(id), (old) =>
        old ? { ...old, pricePerSession: data.pricePerSession } : old
      );
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update price');
    },
  });
}
