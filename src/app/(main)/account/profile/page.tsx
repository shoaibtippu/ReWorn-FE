'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authService } from '@/services/authService';
import type { UserProfile } from '@/types';

const profileSchema = z.object({
  displayName: z.string().min(2, 'Display name is too short'),
  bio: z.string().max(500).optional(),
  city: z.string().optional(),
  phoneNumber: z.string().optional(),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Required'),
  newPassword: z.string().min(8, 'At least 8 characters'),
  confirm: z.string(),
}).refine((d) => d.newPassword === d.confirm, { message: 'Passwords do not match', path: ['confirm'] });

type ProfileForm = z.infer<typeof profileSchema>;
type PasswordForm = z.infer<typeof passwordSchema>;

export default function AccountProfilePage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<'profile' | 'password'>('profile');
  const [saved, setSaved] = useState(false);
  const [pwSaved, setPwSaved] = useState(false);

  const { data: profile, isLoading } = useQuery({
    queryKey: ['my-profile'],
    queryFn: () => authService.getProfile(),
  });

  const { register, handleSubmit, formState: { errors } } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    values: {
      displayName: profile?.displayName ?? '',
      bio: profile?.bio ?? '',
      city: profile?.city ?? '',
      phoneNumber: profile?.phoneNumber ?? '',
    },
  });

  const { register: regPw, handleSubmit: handlePwSubmit, formState: { errors: pwErrors }, reset: resetPw } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
  });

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

  if (isLoading) return <div className="max-w-2xl mx-auto px-4 py-10 animate-pulse">Loading…</div>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl font-semibold text-charcoal mb-8">Account Settings</h1>

      <div className="flex gap-2 mb-8 border-b border-charcoal/10">
        {(['profile', 'password'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`pb-3 px-1 text-sm font-medium capitalize border-b-2 transition-colors ${
              tab === t ? 'border-forest text-forest' : 'border-transparent text-charcoal/50 hover:text-charcoal'
            }`}
          >
            {t === 'profile' ? 'Profile' : 'Change Password'}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <form onSubmit={handleSubmit((d) => updateMutation.mutate(d))} className="space-y-5">
          {[
            { name: 'displayName' as const, label: 'Display Name', type: 'text' },
            { name: 'city' as const, label: 'City', type: 'text' },
            { name: 'phoneNumber' as const, label: 'Phone Number', type: 'tel' },
          ].map(({ name, label, type }) => (
            <div key={name}>
              <label className="block text-sm font-medium text-charcoal mb-1">{label}</label>
              <input
                {...register(name)}
                type={type}
                className="w-full border border-charcoal/20 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest"
              />
              {errors[name] && <p className="text-xs text-red-500 mt-1">{errors[name]?.message}</p>}
            </div>
          ))}

          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">Bio</label>
            <textarea
              {...register('bio')}
              rows={4}
              className="w-full border border-charcoal/20 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest resize-none"
            />
          </div>

          <div className="flex items-center gap-4">
            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="bg-forest text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-forest/90 disabled:opacity-50 transition-colors"
            >
              {updateMutation.isPending ? 'Saving…' : 'Save changes'}
            </button>
            {saved && <span className="text-sm text-forest">Saved!</span>}
            {updateMutation.isError && <span className="text-sm text-red-500">Something went wrong.</span>}
          </div>
        </form>
      )}

      {tab === 'password' && (
        <form onSubmit={handlePwSubmit((d) => pwMutation.mutate(d))} className="space-y-5">
          {[
            { name: 'currentPassword' as const, label: 'Current Password' },
            { name: 'newPassword' as const, label: 'New Password' },
            { name: 'confirm' as const, label: 'Confirm New Password' },
          ].map(({ name, label }) => (
            <div key={name}>
              <label className="block text-sm font-medium text-charcoal mb-1">{label}</label>
              <input
                {...regPw(name)}
                type="password"
                className="w-full border border-charcoal/20 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest"
              />
              {pwErrors[name] && <p className="text-xs text-red-500 mt-1">{pwErrors[name]?.message}</p>}
            </div>
          ))}

          <div className="flex items-center gap-4">
            <button
              type="submit"
              disabled={pwMutation.isPending}
              className="bg-forest text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-forest/90 disabled:opacity-50 transition-colors"
            >
              {pwMutation.isPending ? 'Updating…' : 'Update password'}
            </button>
            {pwSaved && <span className="text-sm text-forest">Password updated!</span>}
            {pwMutation.isError && <span className="text-sm text-red-500">Wrong current password.</span>}
          </div>
        </form>
      )}
    </div>
  );
}
