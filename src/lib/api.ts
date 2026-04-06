import type {
  ApiResponse,
  User,
  LoginRequest,
  RegisterRequest,
  RegisterPhysioRequest,
  WorkSchedule,
  UpdateWorkScheduleRequest,
  UpdateWorkScheduleResponse,
} from '@/types/auth';
import type {
  Appointment,
  Physio,
  TimeSlot,
  ReserveAppointmentRequest,
  ReserveAppointmentResponse,
  PayAppointmentRequest,
  PayAppointmentResponse,
  ScheduleException,
  CreateScheduleExceptionRequest,
  PaymentWithAppointment,
  ScheduleConflictDetails,
  ScheduleExceptionResponse,
} from '@/types/appointment';

interface RequestConfig<T = unknown> {
  url: string;
  params?: Record<string, string | number | undefined>;
  payload?: T;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

const buildUrl = (url: string, params?: RequestConfig['params']): string => {
  const fullUrl = `${API_URL}${url}`;
  if (!params) return fullUrl;

  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) {
      searchParams.append(key, String(value));
    }
  });

  const queryString = searchParams.toString();
  return queryString ? `${fullUrl}?${queryString}` : fullUrl;
};

const fetchOptions = (method: string, payload?: unknown): RequestInit => {
  const options: RequestInit = {
    method,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
  };
  if (payload) {
    options.body = JSON.stringify(payload);
  }
  return options;
};

const apiGet = async <T>({ url, params }: RequestConfig): Promise<ApiResponse<T>> => {
  const response = await fetch(buildUrl(url, params), fetchOptions('GET'));
  return response.json();
};

const apiPost = async <T, P = unknown>({
  url,
  payload,
}: RequestConfig<P>): Promise<ApiResponse<T>> => {
  const response = await fetch(buildUrl(url), fetchOptions('POST', payload));
  return response.json();
};

const apiPut = async <T, P = unknown>({
  url,
  payload,
}: RequestConfig<P>): Promise<ApiResponse<T>> => {
  const response = await fetch(buildUrl(url), fetchOptions('PUT', payload));
  return response.json();
};

const apiPatch = async <T, P = unknown>({
  url,
  payload,
}: RequestConfig<P>): Promise<ApiResponse<T>> => {
  const response = await fetch(buildUrl(url), fetchOptions('PATCH', payload));
  return response.json();
};

const apiDelete = async <T>({ url }: RequestConfig): Promise<ApiResponse<T>> => {
  const response = await fetch(buildUrl(url), fetchOptions('DELETE'));
  return response.json();
};

export const apiAuth = {
  login: (payload: LoginRequest) => apiPost<User, LoginRequest>({ url: '/auth/login', payload }),

  register: (payload: RegisterRequest) =>
    apiPost<User, RegisterRequest>({ url: '/auth/register', payload }),

  registerPhysio: (payload: RegisterPhysioRequest) =>
    apiPost<User, RegisterPhysioRequest>({ url: '/auth/register/physio', payload }),

  logout: () => apiPost<{ message: string }>({ url: '/auth/logout' }),

  getMe: () => apiGet<User>({ url: '/auth/me' }),
};

export interface DayStats {
  date: string;
  patients: number;
  revenue: number;
}

export interface MonthStats {
  month: string;
  totalSlots: number;
  bookedSlots: number;
  totalPatients: number;
  totalRevenue: number;
  cancelledAppointments: number;
}

export interface CompareStats {
  currentMonth: MonthStats;
  previousMonth: MonthStats;
}

export const apiAppointments = {
  getAll: (page: number) => apiGet<Appointment[]>({ url: '/appointments', params: { page } }),

  getWeek: (startDate: string) =>
    apiGet<Appointment[]>({ url: '/appointments/week', params: { startDate } }),

  getWeekSlots: (physioId: string, startDate: string) =>
    apiGet<Record<string, TimeSlot[]>>({
      url: '/appointments/slots/week',
      params: { physioId, startDate },
    }),

  getStats: (period?: 'week' | 'month') =>
    apiGet<DayStats[]>({ url: '/appointments/stats', params: period ? { period } : undefined }),

  getCompareStats: () => apiGet<CompareStats>({ url: '/appointments/compare-stats' }),

  reserve: (payload: ReserveAppointmentRequest) =>
    apiPost<ReserveAppointmentResponse, ReserveAppointmentRequest>({
      url: '/appointments/reserve',
      payload,
    }),

  pay: (payload: PayAppointmentRequest) =>
    apiPost<PayAppointmentResponse, PayAppointmentRequest>({ url: '/appointments/pay', payload }),

  delete: (id: string) => apiDelete<{ message: string }>({ url: `/appointments/${id}` }),

  cancel: (id: string) => apiPatch<Appointment>({ url: `/appointments/${id}/cancel` }),
};

export const apiPhysios = {
  getAll: () => apiGet<Physio[]>({ url: '/physios' }),

  getById: (id: string) => apiGet<Physio>({ url: `/physios/${id}` }),

  updatePrice: (id: string, pricePerSession: number) =>
    apiPatch<{ id: string; name: string; pricePerSession: number }, { pricePerSession: number }>({
      url: `/physios/${id}/price`,
      payload: { pricePerSession },
    }),
};

export const apiWorkSchedule = {
  get: () => apiGet<WorkSchedule[]>({ url: '/work-schedule' }),

  update: (payload: UpdateWorkScheduleRequest) =>
    apiPut<UpdateWorkScheduleResponse, UpdateWorkScheduleRequest>({
      url: '/work-schedule',
      payload,
    }) as Promise<ApiResponse<UpdateWorkScheduleResponse, ScheduleConflictDetails>>,
};

export const apiScheduleExceptions = {
  getAll: () => apiGet<ScheduleException[]>({ url: '/schedule-exceptions' }),

  create: (payload: CreateScheduleExceptionRequest) =>
    apiPost<ScheduleExceptionResponse, CreateScheduleExceptionRequest>({
      url: '/schedule-exceptions',
      payload,
    }) as Promise<ApiResponse<ScheduleExceptionResponse, ScheduleConflictDetails>>,

  delete: (id: string) => apiDelete<{ deleted: boolean }>({ url: `/schedule-exceptions/${id}` }),
};

export interface PaymentStats {
  totalRevenue: number;
}

export const apiPayments = {
  getAll: (page: number, month?: string) =>
    apiGet<PaymentWithAppointment[]>({ url: '/payments', params: { page, month } }),

  getExceptions: (page: number, month?: string) =>
    apiGet<PaymentWithAppointment[]>({ url: '/payments/exceptions', params: { page, month } }),

  getStats: (month?: string) =>
    apiGet<PaymentStats>({ url: '/payments/stats', params: month ? { month } : undefined }),
};
