export type Role = 'ADMIN' | 'PHYSIO' | 'PATIENT';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  pricePerSession: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface WorkSchedule {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}

export interface RegisterPhysioRequest extends RegisterRequest {
  pricePerSession: number;
  workSchedules: WorkSchedule[];
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiError<D = unknown> {
  message?: string;
  messages?: string[];
  errorCode: number;
  details?: D;
}

export interface ApiResponse<T, E = unknown> {
  data: T | null;
  error: ApiError<E> | null;
  pagination?: Pagination;
}

export interface UpdateWorkScheduleRequest {
  schedules: WorkSchedule[];
  confirmCancellation?: boolean;
}

export interface UpdateWorkScheduleResponse {
  schedules: WorkSchedule[];
  cancelledAppointments: string[];
}

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (data: LoginRequest) => Promise<User | null>;
  register: (data: RegisterRequest) => Promise<void>;
  registerPhysio: (data: RegisterPhysioRequest) => Promise<void>;
  logout: () => Promise<void>;
}
