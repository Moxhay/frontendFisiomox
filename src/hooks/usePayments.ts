import { useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { useEffect } from 'react';
import { apiPayments } from '@/lib/api';
import type { Pagination } from '@/types/auth';
import type { PaymentWithAppointment } from '@/types/appointment';

export const paymentKeys = {
  all: ['payments'] as const,
  paginated: (page: number) => [...paymentKeys.all, 'paginated', page] as const,
  monthly: (month: string, page: number) => [...paymentKeys.all, 'monthly', month, page] as const,
  exceptions: (month: string, page: number) => [...paymentKeys.all, 'exceptions', month, page] as const,
  stats: (month?: string) => [...paymentKeys.all, 'stats', month] as const,
};

interface PaymentsApiResponse {
  data: PaymentWithAppointment[] | null;
  error: { message: string } | null;
  pagination?: Pagination;
}

export function usePayments(page: number) {
  return useQuery({
    queryKey: paymentKeys.paginated(page),
    queryFn: async () => {
      const response = (await apiPayments.getAll(page)) as unknown as PaymentsApiResponse;
      if (response.error) throw new Error(response.error.message);
      return {
        data: response.data ?? [],
        pagination: response.pagination!,
      };
    },
  });
}

export function useMonthlyPayments(month: string, page: number) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: paymentKeys.monthly(month, page),
    queryFn: async () => {
      const response = (await apiPayments.getAll(page, month)) as unknown as PaymentsApiResponse;
      if (response.error) throw new Error(response.error.message);
      return {
        data: response.data ?? [],
        pagination: response.pagination!,
      };
    },
    placeholderData: keepPreviousData,
  });

  // Prefetch next page
  useEffect(() => {
    if (query.data?.pagination && page < query.data.pagination.totalPages) {
      queryClient.prefetchQuery({
        queryKey: paymentKeys.monthly(month, page + 1),
        queryFn: async () => {
          const response = (await apiPayments.getAll(
            page + 1,
            month
          )) as unknown as PaymentsApiResponse;
          if (response.error) throw new Error(response.error.message);
          return {
            data: response.data ?? [],
            pagination: response.pagination!,
          };
        },
      });
    }
  }, [queryClient, month, page, query.data?.pagination]);

  return query;
}

export function usePaymentExceptions(month: string, page: number) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: paymentKeys.exceptions(month, page),
    queryFn: async () => {
      const response = (await apiPayments.getExceptions(page, month)) as unknown as PaymentsApiResponse;
      if (response.error) throw new Error(response.error.message);
      return {
        data: response.data ?? [],
        pagination: response.pagination!,
      };
    },
    placeholderData: keepPreviousData,
  });

  // Prefetch next page
  useEffect(() => {
    if (query.data?.pagination && page < query.data.pagination.totalPages) {
      queryClient.prefetchQuery({
        queryKey: paymentKeys.exceptions(month, page + 1),
        queryFn: async () => {
          const response = (await apiPayments.getExceptions(page + 1, month)) as unknown as PaymentsApiResponse;
          if (response.error) throw new Error(response.error.message);
          return {
            data: response.data ?? [],
            pagination: response.pagination!,
          };
        },
      });
    }
  }, [queryClient, month, page, query.data?.pagination]);

  return query;
}

export function usePaymentStats(month?: string) {
  return useQuery({
    queryKey: paymentKeys.stats(month),
    queryFn: async () => {
      const response = await apiPayments.getStats(month);
      if (response.error) throw new Error(response.error.message);
      return response.data!;
    },
  });
}
