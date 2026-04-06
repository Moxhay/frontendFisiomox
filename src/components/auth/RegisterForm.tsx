'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '@/hooks/useAuth';
import { WorkScheduleInput } from './WorkScheduleInput';
import { registerSchema, eurosToCents, type RegisterFormData } from '@/lib/validations/auth';
import type { WorkSchedule } from '@/types/auth';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export function RegisterForm() {
  const router = useRouter();
  const { register: registerUser, registerPhysio } = useAuth();
  const [step, setStep] = useState(1);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    trigger,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: 'PATIENT',
      workSchedules: [],
    },
  });

  const role = useWatch({ control, name: 'role' });
  const workSchedules = useWatch({ control, name: 'workSchedules' }) || [];

  const onSubmit = async (data: RegisterFormData) => {
    try {
      if (data.role === 'PATIENT') {
        await registerUser({
          email: data.email,
          password: data.password,
          name: data.name,
        });
      } else {
        await registerPhysio({
          email: data.email,
          password: data.password,
          name: data.name,
          pricePerSession: eurosToCents(data.pricePerSession!),
          workSchedules: data.workSchedules!,
        });
      }
      const dashboardPath = data.role === 'PATIENT' ? '/dashboard/patient' : '/dashboard/physio';
      router.push(dashboardPath);
    } catch (err) {
      setError('root', {
        message: err instanceof Error ? err.message : 'Registration failed',
      });
    }
  };

  const handleWorkSchedulesChange = (schedules: WorkSchedule[]) => {
    setValue('workSchedules', schedules, { shouldValidate: true });
  };

  const handleNextStep = async () => {
    const fieldsToValidate: (keyof RegisterFormData)[] = [
      'role',
      'name',
      'email',
      'password',
      'confirmPassword',
    ];
    const isValid = await trigger(fieldsToValidate);
    if (isValid) {
      setStep(2);
    }
  };

  const handlePrevStep = () => {
    setStep(1);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {role === 'PHYSIO' && (
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className={`h-2 w-16 rounded-full ${step >= 1 ? 'bg-primary' : 'bg-muted'}`} />
          <div className={`h-2 w-16 rounded-full ${step >= 2 ? 'bg-primary' : 'bg-muted'}`} />
        </div>
      )}

      {step === 1 && (
        <>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">I am a</label>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setValue('role', 'PATIENT')}
                className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  role === 'PATIENT'
                    ? 'bg-primary text-white'
                    : 'bg-muted text-foreground hover:bg-muted/80'
                }`}
              >
                Patient
              </button>
              <button
                type="button"
                onClick={() => setValue('role', 'PHYSIO')}
                className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  role === 'PHYSIO'
                    ? 'bg-primary text-white'
                    : 'bg-muted text-foreground hover:bg-muted/80'
                }`}
              >
                Physiotherapist
              </button>
            </div>
          </div>

          <Input
            id="name"
            type="text"
            label="Name"
            placeholder="Your name"
            error={errors.name?.message}
            {...register('name')}
          />

          <Input
            id="email"
            type="email"
            label="Email"
            placeholder="you@email.com"
            error={errors.email?.message}
            {...register('email')}
          />

          <Input
            id="password"
            type="password"
            label="Password"
            placeholder="Min. 8 characters"
            error={errors.password?.message}
            {...register('password')}
          />

          <Input
            id="confirmPassword"
            type="password"
            label="Confirm password"
            placeholder="Repeat password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          {errors.root && (
            <div className="rounded-md bg-accent-light p-3 text-sm text-accent">
              {errors.root.message}
            </div>
          )}

          {role === 'PATIENT' ? (
            <Button type="submit" isLoading={isSubmitting} fullWidth>
              {isSubmitting ? 'Creating account...' : 'Create account'}
            </Button>
          ) : (
            <Button type="button" onClick={handleNextStep} fullWidth>
              Next
            </Button>
          )}
        </>
      )}

      {step === 2 && role === 'PHYSIO' && (
        <>
          <div>
            <label htmlFor="pricePerSession" className="block text-sm font-medium text-foreground">
              Price per session
            </label>
            <div className="relative mt-1">
              <input
                id="pricePerSession"
                type="text"
                inputMode="decimal"
                {...register('pricePerSession', { valueAsNumber: true })}
                className="block w-full rounded-md border border-border bg-card px-3 py-2 pr-8 text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="50.00"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                &euro;
              </span>
            </div>
            {errors.pricePerSession && (
              <p className="mt-1 text-sm text-accent">{errors.pricePerSession.message}</p>
            )}
          </div>

          <WorkScheduleInput schedules={workSchedules} onChange={handleWorkSchedulesChange} />
          {errors.workSchedules && (
            <p className="text-sm text-accent">{errors.workSchedules.message}</p>
          )}

          {errors.root && (
            <div className="rounded-md bg-accent-light p-3 text-sm text-accent">
              {errors.root.message}
            </div>
          )}

          <div className="flex gap-3">
            <Button type="button" variant="secondary" onClick={handlePrevStep} className="flex-1">
              Back
            </Button>
            <Button type="submit" isLoading={isSubmitting} className="flex-1">
              {isSubmitting ? 'Creating...' : 'Create account'}
            </Button>
          </div>
        </>
      )}

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link href="/login" className="font-medium text-primary hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}
