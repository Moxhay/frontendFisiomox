import type { User, WorkSchedule } from './auth';

export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED';
export type PaymentStatus = 'PENDING' | 'SUCCEEDED' | 'FAILED' | 'REFUNDED';

export interface Appointment {
  id: string;
  dateTime: string;
  duration: number;
  notes: string | null;
  status: AppointmentStatus;
  physioId: string;
  patientId: string;
  physio: Pick<User, 'id' | 'name' | 'email' | 'pricePerSession'>;
  patient: Pick<User, 'id' | 'name' | 'email'>;
  payment: Payment | null;
  cancelledById: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  stripePaymentIntentId: string;
  amount: number;
  status: PaymentStatus;
  createdAt: string;
}

export interface Physio extends User {
  workSchedules: WorkSchedule[];
}

export type TimeSlot = string;

export interface ReserveAppointmentRequest {
  physioId: string;
  dateTime: string;
  notes?: string;
}

export interface ReserveAppointmentResponse {
  appointmentId: string;
  expiresAt: string;
}

export interface PayAppointmentRequest {
  appointmentId: string;
  paymentMethodId: string;
}

export interface PayAppointmentResponse {
  status: 'succeeded' | 'requires_action' | 'failed';
  clientSecret?: string;
  appointment?: Appointment;
}

export interface ScheduleException {
  id: string;
  physioId: string;
  date: string;
  isWorkingDay: boolean;
  startTime: string | null;
  endTime: string | null;
  createdAt: string;
}

export interface CreateScheduleExceptionRequest {
  date: string;
  isWorkingDay: boolean;
  startTime?: string;
  endTime?: string;
  confirmCancellation?: boolean;
}

export interface ConflictingAppointment {
  id: string;
  dateTime: string;
  patient: Pick<User, 'id' | 'name' | 'email'>;
}

export interface ScheduleConflictDetails {
  conflictingAppointments: ConflictingAppointment[];
}

export interface ScheduleExceptionResponse {
  exception: ScheduleException;
  cancelledAppointments: string[];
}

export interface PaymentWithAppointment extends Payment {
  appointment: {
    id: string;
    dateTime: string;
    status: AppointmentStatus;
    physio: { id: string; name: string };
    patient: { id: string; name: string };
  };
}
