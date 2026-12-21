'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authService } from '@/services/authService';
import { signupSchema, type SignupInput } from '@/validations/auth';
import GoogleSignInButton from '@/components/shared/GoogleSignInButton';

export default function SignupPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignupInput>({ resolver: zodResolver(signupSchema) });

  async function onSubmit(data: SignupInput) {
    try {
      await authService.signup(data);
      router.push('/login?registered=1');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Sign up failed.';
      setError('root', { message: msg });
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-ivory px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm p-8">
        <h1 className="font-display text-3xl font-semibold text-charcoal mb-2">Create account</h1>
        <p className="text-sm text-charcoal/60 mb-8">Join Pakistan&apos;s premium thrift marketplace</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">Full name</label>
            <input
              {...register('fullName')}
              className="w-full border border-charcoal/20 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest"
              placeholder="Ayesha Khan"
            />
            {errors.fullName && <p className="mt-1 text-xs text-red-500">{errors.fullName.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">Email</label>
            <input
              {...register('email')}
              type="email"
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
              className="w-full border border-charcoal/20 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest"
              placeholder="Min 8 characters"
            />
            {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">City <span className="text-charcoal/40">(optional)</span></label>
            <input
              {...register('city')}
              className="w-full border border-charcoal/20 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest"
              placeholder="Karachi, Lahore, Islamabad…"
            />
          </div>

          {errors.root && (
            <p className="text-xs text-red-500 bg-red-50 px-3 py-2 rounded-lg">{errors.root.message}</p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-forest text-white rounded-lg py-2.5 font-medium text-sm hover:bg-forest/90 disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <div className="mt-6">
          <div className="relative flex items-center gap-3 mb-4">
            <div className="flex-1 border-t border-charcoal/15" />
            <span className="text-xs text-charcoal/40">or sign up with</span>
            <div className="flex-1 border-t border-charcoal/15" />
          </div>
          <GoogleSignInButton onSuccess={() => router.push('/products')} />
        </div>

        <p className="mt-6 text-center text-sm text-charcoal/60">
          Already have an account?{' '}
          <Link href="/login" className="text-forest font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
