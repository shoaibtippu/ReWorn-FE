'use client';

import { useState, Suspense } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'motion/react';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { authService } from '@/services/authService';
import { loginSchema, type LoginInput } from '@/validations/auth';
import GoogleSignInButton from '@/components/shared/GoogleSignInButton';
import { saveAuth } from '@/lib/authCookies';

const inputCls = 'w-full bg-stone-50 border-2 border-transparent rounded-xl px-4 py-3 text-sm font-medium text-charcoal placeholder:text-charcoal/30 focus:outline-none focus:border-forest focus:bg-white transition-all duration-200';
const labelCls = 'block text-xs font-semibold text-charcoal/50 uppercase tracking-wider mb-1.5';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showPw, setShowPw] = useState(false);

  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } =
    useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(data: LoginInput) {
    try {
      const res = await authService.login(data.email, data.password);
      saveAuth(res.accessToken);
      window.location.href = searchParams.get('redirect') ?? '/';
    } catch (err) {
      setError('root', { message: err instanceof Error ? err.message : 'Invalid credentials.' });
    }
  }

  const fields = [
    { name: 'email' as const, label: 'Email address', type: 'email', placeholder: 'you@example.com' },
    { name: 'password' as const, label: 'Password', type: showPw ? 'text' : 'password', placeholder: '••••••••' },
  ];

  return (
    <>
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {fields.map(({ name, label, type, placeholder }, i) => (
        <motion.div
          key={name}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 + i * 0.08 }}
        >
          <label className={labelCls}>{label}</label>
          <div className="relative">
            <input
              {...register(name)}
              type={type}
              placeholder={placeholder}
              autoComplete={name === 'email' ? 'email' : 'current-password'}
              className={inputCls}
            />
            {name === 'password' && (
              <button
                type="button"
                onClick={() => setShowPw((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal/30 hover:text-charcoal/60 transition-colors"
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            )}
          </div>
          {errors[name] && (
            <motion.p
              initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
              className="mt-1.5 text-xs text-red-500"
            >
              {errors[name]!.message}
            </motion.p>
          )}
        </motion.div>
      ))}

      {errors.root && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
          className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-100 px-3 py-2.5 rounded-xl"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
          {errors.root.message}
        </motion.div>
      )}

      <div className="flex justify-end -mt-1">
        <Link href="/forgot-password" className="text-xs text-forest hover:underline">Forgot password?</Link>
      </div>

      <motion.button
        type="submit"
        disabled={isSubmitting}
        className="w-full flex items-center justify-center gap-2 bg-charcoal text-white rounded-xl py-3.5 font-semibold text-sm hover:bg-charcoal/90 disabled:opacity-50 transition-colors"
        whileTap={{ scale: 0.98 }}
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.42 }}
      >
        {isSubmitting ? 'Signing in…' : (
          <><span>Sign in</span><ArrowRight size={15} /></>
        )}
      </motion.button>

      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
        className="relative flex items-center gap-3 pt-1"
      >
        <div className="flex-1 border-t border-charcoal/10" />
        <span className="text-[11px] text-charcoal/35 font-medium">or continue with</span>
        <div className="flex-1 border-t border-charcoal/10" />
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.56 }}>
        <GoogleSignInButton onSuccess={() => { window.location.href = searchParams.get('redirect') ?? '/'; }} />
      </motion.div>
    </form>

    <p className="mt-7 text-center text-sm text-charcoal/50">
      No account?{' '}
      <Link
        href={searchParams.get('redirect') ? `/signup?redirect=${encodeURIComponent(searchParams.get('redirect')!)}` : '/signup'}
        className="text-forest font-semibold hover:underline"
      >
        Sign up free
      </Link>
    </p>
    </>
  );
}

export default function LoginPage() {
  return (
    <main className="min-h-screen flex">
      {/* ── Left branding panel ──────────────────────────── */}
      <div className="hidden lg:flex lg:w-5/12 xl:w-1/2 bg-charcoal flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_#2D5016_0%,_transparent_60%)] opacity-70" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_#C4A882_0%,_transparent_55%)] opacity-20" />

        <motion.div
          initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
          className="relative z-10"
        >
          <span className="font-display text-2xl font-bold text-white tracking-wide">RE:WORN</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.15 }}
          className="relative z-10"
        >
          <h2 className="font-display text-4xl xl:text-5xl font-semibold text-white leading-tight mb-4">
            Fashion with a second story.
          </h2>
          <p className="text-white/55 text-sm leading-relaxed max-w-sm">
            Pakistan&apos;s premium peer-to-peer thrift marketplace. Buy and sell pre-loved fashion — sustainably.
          </p>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
          className="relative z-10 text-white/25 text-xs"
        >
          © 2026 RE:WORN
        </motion.p>
      </div>

      {/* ── Right form panel ─────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center bg-ivory px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-sm"
        >
          <div className="lg:hidden mb-8">
            <span className="font-display text-xl font-bold text-charcoal">RE:WORN</span>
          </div>

          <h1 className="font-display text-3xl font-semibold text-charcoal mb-1">Welcome back</h1>
          <p className="text-sm text-charcoal/50 mb-8">Sign in to your account</p>

          <Suspense>
            <LoginForm />
          </Suspense>
        </motion.div>
      </div>
    </main>
  );
}
