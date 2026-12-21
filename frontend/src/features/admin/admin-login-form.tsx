'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Info, Lock, LogIn, Mail, ShieldCheck } from 'lucide-react';
import { loginSchema, type LoginInput } from '@/schemas/customer.schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function AdminLoginForm() {
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = React.useState(false);
  const [statusNote, setStatusNote] = React.useState<string | null>(null);

  const { register, handleSubmit } = useForm<LoginInput>({
    defaultValues: { email: '', password: '' },
  });

  function onSubmit(raw: LoginInput) {
    const parsed = loginSchema.safeParse(raw);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      setStatusNote(null);
      return;
    }

    setErrors({});
    setStatusNote(
      'Credentials validated with Zod. Live admin authentication requires Neon Auth (email/password) and a verified admin_profiles record on the backend — social/Google login is disabled for admin accounts.',
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground-secondary">
        <ShieldCheck className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
        <span>Email &amp; password only — third-party sign-in is disabled for Admin access.</span>
      </div>

      <div>
        <label htmlFor="admin-email" className="mb-1.5 block text-xs font-semibold text-foreground">
          Admin Email Address
        </label>
        <div className="relative">
          <Mail
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted"
            aria-hidden="true"
          />
          <Input
            id="admin-email"
            type="email"
            autoComplete="email"
            placeholder="admin@company.com"
            className="pl-9"
            {...register('email')}
          />
        </div>
        {errors.email && <p className="mt-1 text-xs text-status-urgent-fg">{errors.email}</p>}
      </div>

      <div>
        <label
          htmlFor="admin-password"
          className="mb-1.5 block text-xs font-semibold text-foreground"
        >
          Password
        </label>
        <div className="relative">
          <Lock
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted"
            aria-hidden="true"
          />
          <Input
            id="admin-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="••••••••"
            className="pl-9 pr-10"
            {...register('password')}
          />
          <button
            type="button"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-foreground-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {errors.password && <p className="mt-1 text-xs text-status-urgent-fg">{errors.password}</p>}
      </div>

      {statusNote && (
        <div className="flex items-start gap-2 rounded-lg bg-status-info-bg p-3 text-xs text-status-info-fg">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{statusNote}</span>
        </div>
      )}

      <Button type="submit" className="w-full">
        <LogIn className="h-4 w-4" />
        Sign In to Admin Portal
      </Button>
    </form>
  );
}
