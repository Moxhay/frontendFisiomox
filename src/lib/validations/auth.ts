import { z } from 'zod';

const workScheduleSchema = z.object({
  dayOfWeek: z.number().min(0).max(6),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Invalid time format (HH:MM)'),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, 'Invalid time format (HH:MM)'),
});

export const registerSchema = z
  .object({
    role: z.enum(['PATIENT', 'PHYSIO']),
    name: z.string().min(1, 'Name is required'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
    pricePerSession: z.number().optional(),
    workSchedules: z.array(workScheduleSchema).optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
  .refine(
    (data) => {
      if (data.role === 'PHYSIO') {
        return data.pricePerSession !== undefined && data.pricePerSession >= 0.01;
      }
      return true;
    },
    { message: 'Price must be at least 0.01€', path: ['pricePerSession'] }
  )
  .refine(
    (data) => {
      if (data.role === 'PHYSIO') {
        return data.workSchedules && data.workSchedules.length > 0;
      }
      return true;
    },
    { message: 'Add at least one work schedule', path: ['workSchedules'] }
  );

export type RegisterFormData = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export function eurosToCents(euros: number): number {
  return Math.round(euros * 100);
}
