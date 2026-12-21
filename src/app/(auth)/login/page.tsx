'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { authService } from '@/services/authService';
import { loginSchema, type LoginInput } from '@/validations/auth';
import GoogleSignInButton from '@/components/shared/GoogleSignInButton';
import { saveAuth } from '@/lib/authCookies';

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(data: LoginInput) {
    try {
      const res = await authService.login(data.email, data.password);
      saveAuth(res.accessToken);
      const redirect = searchParams.get('redirect') ?? '/';
      router.push(redirect);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Login failed.';
      setError('root', { message: msg });
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-ivory px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm p-8">
        <h1 className="font-display text-3xl font-semibold text-charcoal mb-2">Welcome back</h1>
        <p className="text-sm text-charcoal/60 mb-8">Sign in to your RE:WORN account</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">Email</label>
            <input
              {...register('email')}
              type="email"
              autoComplete="email"
              className="w-full border border-charcoal/20 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest"
              placeholder="you@example.com"
            />
            {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">Password</label>
            <input
              {...register('password')}
              type="password"
              autoComplete="current-password"
              className="w-full border border-charcoal/20 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest"
              placeholder="••••••••"
            />
            {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
          </div>

          {errors.root && (
            <p className="text-xs text-red-500 bg-red-50 px-3 py-2 rounded-lg">{errors.root.message}</p>
          )}

          <div className="flex justify-end">
            <Link href="/forgot-password" className="text-xs text-forest hover:underline">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-forest text-white rounded-lg py-2.5 font-medium text-sm hover:bg-forest/90 disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="mt-6">
          <div className="relative flex items-center gap-3 mb-4">
            <div className="flex-1 border-t border-charcoal/15" />
            <span className="text-xs text-charcoal/40">or</span>
            <div className="flex-1 border-t border-charcoal/15" />
          </div>
          <GoogleSignInButton onSuccess={() => router.push('/products')} />
        </div>

        <p className="mt-6 text-center text-sm text-charcoal/60">
          Don&apos;t have an account?{' '}
          <Link href="/signup" className="text-forest font-medium hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </main>
  );
}
