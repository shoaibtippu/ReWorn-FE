'use client';

import { useState, Suspense } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'motion/react';
import { Eye, EyeOff, ArrowRight, Check } from 'lucide-react';
import { authService } from '@/services/authService';
import { signupSchema, type SignupInput } from '@/validations/auth';
import GoogleSignInButton from '@/components/shared/GoogleSignInButton';

const inputCls = 'w-full bg-stone-50 border-2 border-transparent rounded-xl px-4 py-3 text-sm font-medium text-charcoal placeholder:text-charcoal/30 focus:outline-none focus:border-forest focus:bg-white transition-all duration-200';
const labelCls = 'block text-xs font-semibold text-charcoal/50 uppercase tracking-wider mb-1.5';

const perks = [
  'List items in under 2 minutes',
  'Secure payments & buyer protection',
  'Connect with 1000s of fashion lovers',
];

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') ?? '/';
  const [showPw, setShowPw] = useState(false);

  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } =
    useForm<SignupInput>({ resolver: zodResolver(signupSchema) });

  async function onSubmit(data: SignupInput) {
    try {
      await authService.signup(data);
      // Signup returns 201 with no token — redirect to login, preserving the destination
      const params = new URLSearchParams({ registered: '1' });
      if (redirect !== '/') params.set('redirect', redirect);
      router.push(`/login?${params}`);
    } catch (err) {
      setError('root', { message: err instanceof Error ? err.message : 'Sign up failed.' });
    }
  }

  const fields: { name: keyof SignupInput; label: string; type?: string; placeholder: string; optional?: boolean }[] = [
    { name: 'fullName',    label: 'Full name',     placeholder: 'Ayesha Khan' },
    { name: 'email',       label: 'Email address', type: 'email', placeholder: 'you@example.com' },
    { name: 'password',    label: 'Password',      type: 'password', placeholder: 'Min 8 characters' },
    { name: 'city',        label: 'City',          placeholder: 'Karachi, Lahore, Islamabad…', optional: true },
  ];

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {fields.map(({ name, label, type, placeholder, optional }, i) => (
          <motion.div
            key={name}
            initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 + i * 0.07 }}
          >
            <label className={labelCls}>
              {label}
              {optional && <span className="ml-1 normal-case font-normal text-charcoal/30">(optional)</span>}
            </label>
            <div className="relative">
              <input
                {...register(name)}
                type={name === 'password' ? (showPw ? 'text' : 'password') : (type ?? 'text')}
                placeholder={placeholder}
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
                {errors[name]!.message as string}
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

        <motion.button
          type="submit"
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-2 bg-charcoal text-white rounded-xl py-3.5 font-semibold text-sm hover:bg-charcoal/90 disabled:opacity-50 transition-colors mt-2"
          whileTap={{ scale: 0.98 }}
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.52 }}
        >
          {isSubmitting ? 'Creating account…' : (
            <><span>Create account</span><ArrowRight size={15} /></>
          )}
        </motion.button>

        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.58 }}
          className="relative flex items-center gap-3 pt-1"
        >
          <div className="flex-1 border-t border-charcoal/10" />
          <span className="text-[11px] text-charcoal/35 font-medium">or sign up with</span>
          <div className="flex-1 border-t border-charcoal/10" />
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.64 }}>
          <GoogleSignInButton onSuccess={() => { window.location.href = redirect; }} />
        </motion.div>
      </form>

      <p className="mt-7 text-center text-sm text-charcoal/50">
        Already have an account?{' '}
        <Link
          href={redirect !== '/' ? `/login?redirect=${encodeURIComponent(redirect)}` : '/login'}
          className="text-forest font-semibold hover:underline"
        >
          Sign in
        </Link>
      </p>
    </>
  );
}

export default function SignupPage() {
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
          className="relative z-10 space-y-6"
        >
          <div>
            <h2 className="font-display text-4xl xl:text-5xl font-semibold text-white leading-tight mb-3">
              Your wardrobe deserves a second life.
            </h2>
            <p className="text-white/50 text-sm leading-relaxed">
              Join Pakistan&apos;s premium thrift community and start buying and selling today.
            </p>
          </div>
          <ul className="space-y-3">
            {perks.map((p, i) => (
              <motion.li
                key={p}
                initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.1 }}
                className="flex items-center gap-3 text-sm text-white/70"
              >
                <span className="w-5 h-5 rounded-full bg-forest/50 flex items-center justify-center shrink-0">
                  <Check size={11} className="text-white" />
                </span>
                {p}
              </motion.li>
            ))}
          </ul>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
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

          <h1 className="font-display text-3xl font-semibold text-charcoal mb-1">Create account</h1>
          <p className="text-sm text-charcoal/50 mb-8">Start buying and selling in minutes</p>

          <Suspense>
            <SignupForm />
          </Suspense>
        </motion.div>
      </div>
    </main>
  );
}
