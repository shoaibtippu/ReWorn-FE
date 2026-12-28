'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'motion/react';
import { Camera, User } from 'lucide-react';
import { authService } from '@/services/authService';
import type { UserProfile } from '@/types';

const profileSchema = z.object({
  displayName:  z.string().min(2, 'At least 2 characters'),
  bio:          z.string().max(500).optional(),
  city:         z.string().optional(),
  phoneNumber:  z.string().optional(),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Required'),
  newPassword:     z.string().min(8, 'At least 8 characters'),
  confirm:         z.string(),
}).refine((d) => d.newPassword === d.confirm, {
  message: 'Passwords do not match',
  path: ['confirm'],
});

type ProfileForm = z.infer<typeof profileSchema>;
type PasswordForm = z.infer<typeof passwordSchema>;

const inputCls = 'w-full bg-stone-50 border-2 border-transparent rounded-xl px-4 py-3 text-sm font-medium text-charcoal placeholder:text-charcoal/30 focus:outline-none focus:border-forest focus:bg-white transition-all duration-200';
const labelCls = 'block text-xs font-semibold text-charcoal/50 uppercase tracking-wider mb-1.5';

export default function AccountProfilePage() {
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<'profile' | 'password'>('profile');
  const [saved, setSaved] = useState(false);
  const [pwSaved, setPwSaved] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const { data: profile, isLoading } = useQuery({
    queryKey: ['my-profile'],
    queryFn: () => authService.getProfile(),
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { register, handleSubmit, formState: { errors } } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema) as any,
    values: {
      displayName: profile?.displayName ?? '',
      bio:         profile?.bio ?? '',
      city:        profile?.city ?? '',
      phoneNumber: profile?.phoneNumber ?? '',
    },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { register: regPw, handleSubmit: handlePwSubmit, formState: { errors: pwErrors }, reset: resetPw } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema) as any,
  });

  // Clear password fields whenever the tab changes
  useEffect(() => { resetPw(); }, [tab, resetPw]);

  const updateMutation = useMutation({
    mutationFn: (data: ProfileForm) => authService.updateProfile(data as Partial<UserProfile>),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-profile'] });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    },
  });

  const pwMutation = useMutation({
    mutationFn: (data: PasswordForm) => authService.changePassword(data.currentPassword, data.newPassword),
    onSuccess: () => {
      resetPw();
      setPwSaved(true);
      setTimeout(() => setPwSaved(false), 3000);
    },
  });

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setAvatarError('Only JPEG, PNG and WebP images are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAvatarError('Image must be under 5 MB.');
      return;
    }

    setAvatarError(null);
    setAvatarUploading(true);

    const preview = URL.createObjectURL(file);
    setAvatarPreview(preview);

    try {
      await authService.uploadAvatar(file);
      await qc.invalidateQueries({ queryKey: ['my-profile'] });
    } catch {
      setAvatarError('Upload failed. Please try again.');
      setAvatarPreview(null);
    } finally {
      setAvatarUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  const avatarSrc = avatarPreview ?? profile?.imageUrl;

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-48 bg-stone-200 rounded-xl" />
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 rounded-full bg-stone-200" />
            <div className="space-y-2">
              <div className="h-4 w-32 bg-stone-200 rounded-lg" />
              <div className="h-3 w-24 bg-stone-200 rounded-lg" />
            </div>
          </div>
          <div className="h-48 bg-stone-200 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <h1 className="font-display text-3xl font-semibold text-charcoal mb-1">Account Settings</h1>
        <p className="text-sm text-charcoal/50 mb-8">Manage your profile and security settings.</p>
      </motion.div>

      {/* ── Avatar ───────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.08 }}
        className="bg-white rounded-2xl p-6 shadow-sm mb-6"
      >
        <div className="flex items-center gap-5">
          <div className="relative shrink-0">
            <div className="relative w-20 h-20 rounded-full overflow-hidden bg-stone-100 ring-4 ring-stone-50">
              {avatarSrc ? (
                <Image src={avatarSrc} alt="Profile picture" fill className="object-cover" sizes="80px" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <User className="w-9 h-9 text-charcoal/25" />
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={avatarUploading}
              className="absolute -bottom-1 -right-1 w-7 h-7 bg-charcoal text-white rounded-full flex items-center justify-center hover:bg-charcoal/80 transition-colors shadow-sm disabled:opacity-50"
            >
              {avatarUploading ? (
                <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Camera className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
          <div>
            <p className="font-semibold text-charcoal">{profile?.displayName ?? 'Your Name'}</p>
            <p className="text-sm text-charcoal/40 mt-0.5">{profile?.email}</p>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={avatarUploading}
              className="mt-2 text-xs font-semibold text-forest hover:text-forest/70 transition-colors disabled:opacity-50"
            >
              {avatarUploading ? 'Uploading…' : 'Change photo'}
            </button>
          </div>
        </div>
        {avatarError && (
          <p className="mt-3 text-xs text-red-500 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0 inline-block" />
            {avatarError}
          </p>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp"
          className="hidden"
          onChange={handleAvatarChange}
        />
      </motion.div>

      {/* ── Tabs ─────────────────────────────────────────── */}
      <div className="flex gap-1 mb-6 border-b border-charcoal/10">
        {(['profile', 'password'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`pb-3 px-2 text-sm font-semibold capitalize border-b-2 transition-colors ${
              tab === t
                ? 'border-forest text-forest'
                : 'border-transparent text-charcoal/40 hover:text-charcoal'
            }`}
          >
            {t === 'profile' ? 'Profile' : 'Change Password'}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <motion.div
          key="profile"
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-2xl p-6 shadow-sm"
        >
          <form onSubmit={handleSubmit((d) => updateMutation.mutate(d))} className="space-y-5">
            <div>
              <label className={labelCls}>Display Name</label>
              <input {...register('displayName')} className={inputCls} placeholder="Your name" />
              {errors.displayName && <p className="text-xs text-red-500 mt-1.5">{errors.displayName.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>City</label>
                <input {...register('city')} className={inputCls} placeholder="Karachi, Lahore…" />
              </div>
              <div>
                <label className={labelCls}>Phone Number</label>
                <input {...register('phoneNumber')} type="tel" className={inputCls} placeholder="+92 300 1234567" />
              </div>
            </div>

            <div>
              <label className={labelCls}>Bio <span className="normal-case font-normal text-charcoal/30">(optional)</span></label>
              <textarea
                {...register('bio')}
                rows={4}
                className={`${inputCls} resize-none`}
                placeholder="Tell buyers a little about yourself…"
              />
              {errors.bio && <p className="text-xs text-red-500 mt-1.5">{errors.bio.message}</p>}
            </div>

            <div className="flex items-center gap-4 pt-1">
              <button
                type="submit"
                disabled={updateMutation.isPending}
                className="bg-charcoal text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-charcoal/90 disabled:opacity-50 transition-colors"
              >
                {updateMutation.isPending ? 'Saving…' : 'Save changes'}
              </button>
              {saved && (
                <motion.span
                  initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }}
                  className="text-sm font-medium text-forest"
                >
                  Saved!
                </motion.span>
              )}
              {updateMutation.isError && (
                <span className="text-sm text-red-500">Something went wrong.</span>
              )}
            </div>
          </form>
        </motion.div>
      )}

      {tab === 'password' && (
        <motion.div
          key="password"
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-2xl p-6 shadow-sm"
        >
          <form onSubmit={handlePwSubmit((d) => pwMutation.mutate(d))} className="space-y-5">
            {[
              { name: 'currentPassword' as const, label: 'Current Password' },
              { name: 'newPassword' as const,     label: 'New Password' },
              { name: 'confirm' as const,          label: 'Confirm New Password' },
            ].map(({ name, label }) => (
              <div key={name}>
                <label className={labelCls}>{label}</label>
                <input {...regPw(name)} type="password" className={inputCls} />
                {pwErrors[name] && <p className="text-xs text-red-500 mt-1.5">{pwErrors[name]?.message}</p>}
              </div>
            ))}

            <div className="flex items-center gap-4 pt-1">
              <button
                type="submit"
                disabled={pwMutation.isPending}
                className="bg-charcoal text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-charcoal/90 disabled:opacity-50 transition-colors"
              >
                {pwMutation.isPending ? 'Updating…' : 'Update password'}
              </button>
              {pwSaved && (
                <motion.span
                  initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }}
                  className="text-sm font-medium text-forest"
                >
                  Password updated!
                </motion.span>
              )}
              {pwMutation.isError && (
                <span className="text-sm text-red-500">Wrong current password.</span>
              )}
            </div>
          </form>
        </motion.div>
      )}
    </div>
  );
}
