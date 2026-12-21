'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authService } from '@/services/authService';

const schema = z.object({
  newPassword: z.string().min(8, 'At least 8 characters'),
  confirm: z.string(),
}).refine((d) => d.newPassword === d.confirm, { message: 'Passwords do not match', path: ['confirm'] });

type FormData = z.infer<typeof schema>;

function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get('token') ?? '';
  const email = params.get('email') ?? '';
  const [done, setDone] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  async function onSubmit(data: FormData) {
    await authService.resetPassword(token, email, data.newPassword);
    setDone(true);
    setTimeout(() => router.push('/login'), 3000);
  }

  if (done) {
    return (
      <p className="text-sm text-charcoal/70">
        Password reset! Redirecting to sign in…
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {[
        { name: 'newPassword' as const, label: 'New Password' },
        { name: 'confirm' as const, label: 'Confirm Password' },
      ].map(({ name, label }) => (
        <div key={name}>
          <label className="block text-sm font-medium text-charcoal mb-1">{label}</label>
          <input
            {...register(name)}
            type="password"
            className="w-full border border-charcoal/20 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest"
          />
          {errors[name] && <p className="text-xs text-red-500 mt-1">{errors[name]?.message}</p>}
        </div>
      ))}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-forest text-white rounded-lg py-2.5 font-medium text-sm hover:bg-forest/90 disabled:opacity-50 transition-colors"
      >
        {isSubmitting ? 'Resetting…' : 'Reset Password'}
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-ivory px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm p-8">
        <h1 className="font-display text-3xl font-semibold text-charcoal mb-2">Reset Password</h1>
        <p className="text-sm text-charcoal/60 mb-8">Enter your new password below.</p>
        <Suspense fallback={<div className="animate-pulse h-32" />}>
          <ResetPasswordForm />
        </Suspense>
        <p className="mt-6 text-center text-sm text-charcoal/60">
          <Link href="/login" className="text-forest font-medium hover:underline">Back to sign in</Link>
        </p>
      </div>
    </main>
  );
}
