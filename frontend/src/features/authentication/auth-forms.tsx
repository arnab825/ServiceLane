'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Info, Lock, LogIn, Mail, User, UserPlus } from 'lucide-react';
import {
  loginSchema,
  registerSchema,
  type LoginInput,
  type RegisterInput,
} from '@/schemas/customer.schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { authClient } from '@/lib/auth-client';
import { cn } from '@/lib/utils';

function GoogleLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn('h-4 w-4 shrink-0', className)}>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function AuthDivider() {
  return (
    <div className="relative flex items-center py-0.5" aria-hidden="true">
      <div className="w-full border-t border-border" />
      <span className="shrink-0 px-3 text-[11px] font-medium uppercase tracking-[0.06em] text-foreground-muted">
        or
      </span>
      <div className="w-full border-t border-border" />
    </div>
  );
}

export function LoginForm({ onSwitchMode }: { onSwitchMode?: () => void } = {}) {
  const router = useRouter();
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [statusNote, setStatusNote] = React.useState<string | null>(null);
  const { register, handleSubmit } = useForm<LoginInput>({
    defaultValues: { email: '', password: '' },
  });

  async function onSubmit(raw: LoginInput) {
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
    if (!authClient) {
      setStatusNote('NEXT_PUBLIC_NEON_AUTH_URL is not configured in frontend/.env.');
      return;
    }
    setIsSubmitting(true);
    setStatusNote(null);
    try {
      const { error } = await authClient.signIn.email({
        email: parsed.data.email,
        password: parsed.data.password,
      });
      if (error) {
        setStatusNote(error.message ?? 'Unable to sign in. Please check your credentials.');
        return;
      }
      router.push('/garage');
    } catch (err) {
      setStatusNote(err instanceof Error ? err.message : 'Unable to reach Neon Auth.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleClick() {
    setErrors({});
    if (!authClient) {
      setStatusNote('NEXT_PUBLIC_NEON_AUTH_URL is not configured in frontend/.env.');
      return;
    }
    setIsSubmitting(true);
    setStatusNote(null);
    try {
      const { error } = await authClient.signIn.social({
        provider: 'google',
        callbackURL: `${window.location.origin}/garage`,
      });
      if (error) {
        setStatusNote(error.message ?? 'Google sign-in failed.');
      }
    } catch (err) {
      setStatusNote(err instanceof Error ? err.message : 'Unable to start Google sign-in.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3.5">
      <Button type="button" variant="outline" className="w-full" onClick={handleGoogleClick}>
        <GoogleLogo />
        Sign in with Google
      </Button>

      <AuthDivider />

      <div>
        <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold text-foreground">
          Email Address
        </label>
        <div className="relative">
          <Mail
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted"
            aria-hidden="true"
          />
          <Input
            id="login-email"
            type="email"
            placeholder="you@example.com"
            className="pl-9"
            {...register('email')}
          />
        </div>
        {errors.email && <p className="mt-1 text-xs text-status-urgent-fg">{errors.email}</p>}
      </div>

      <div>
        <label
          htmlFor="login-password"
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
            id="login-password"
            type={showPassword ? 'text' : 'password'}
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

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        <LogIn className="h-4 w-4" />
        {isSubmitting ? 'Signing in...' : 'Sign In'}
      </Button>

      <p className="text-center text-xs text-foreground-muted">
        Don&apos;t have an account?{' '}
        {onSwitchMode ? (
          <button
            type="button"
            onClick={onSwitchMode}
            className="font-medium text-accent hover:underline"
          >
            Create one
          </button>
        ) : (
          <Link href="/register" className="font-medium text-accent hover:underline">
            Create one
          </Link>
        )}
      </p>
    </form>
  );
}

export function RegisterForm({ onSwitchMode }: { onSwitchMode?: () => void } = {}) {
  const router = useRouter();
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [accountType, setAccountType] = React.useState<RegisterInput['accountType']>('CUSTOMER');
  const [showPassword, setShowPassword] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [statusNote, setStatusNote] = React.useState<string | null>(null);
  const { register, handleSubmit } = useForm<RegisterInput>({
    defaultValues: { fullName: '', email: '', password: '', accountType: 'CUSTOMER' },
  });

  async function onSubmit(raw: RegisterInput) {
    const parsed = registerSchema.safeParse({ ...raw, accountType });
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
    if (!authClient) {
      setStatusNote('NEXT_PUBLIC_NEON_AUTH_URL is not configured in frontend/.env.');
      return;
    }
    setIsSubmitting(true);
    setStatusNote(null);
    try {
      const { error } = await authClient.signUp.email({
        email: parsed.data.email,
        password: parsed.data.password,
        name: parsed.data.fullName,
      });
      if (error) {
        setStatusNote(error.message ?? 'Unable to create account.');
        return;
      }
      if (accountType === 'WORKSHOP_OWNER') {
        window.localStorage.setItem('servicelane_intended_role', 'WORKSHOP_OWNER');
      } else {
        window.localStorage.removeItem('servicelane_intended_role');
      }
      router.push(accountType === 'WORKSHOP_OWNER' ? '/workshop' : '/garage');
    } catch (err) {
      setStatusNote(err instanceof Error ? err.message : 'Unable to reach Neon Auth.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleClick() {
    setErrors({});
    if (!authClient) {
      setStatusNote('NEXT_PUBLIC_NEON_AUTH_URL is not configured in frontend/.env.');
      return;
    }
    setIsSubmitting(true);
    setStatusNote(null);
    try {
      if (accountType === 'WORKSHOP_OWNER') {
        window.localStorage.setItem('servicelane_intended_role', 'WORKSHOP_OWNER');
      } else {
        window.localStorage.removeItem('servicelane_intended_role');
      }
      const target = accountType === 'WORKSHOP_OWNER' ? '/workshop' : '/garage';
      const { error } = await authClient.signIn.social({
        provider: 'google',
        callbackURL: `${window.location.origin}${target}`,
      });
      if (error) {
        setStatusNote(error.message ?? 'Google sign-up failed.');
      }
    } catch (err) {
      setStatusNote(err instanceof Error ? err.message : 'Unable to start Google sign-up.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-2.5">
      <div className="grid grid-cols-2 gap-2">
        {(
          [
            { id: 'CUSTOMER', label: 'Vehicle Owner' },
            { id: 'WORKSHOP_OWNER', label: 'Workshop Owner' },
          ] as const
        ).map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => setAccountType(option.id)}
            className={cn(
              'rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors',
              accountType === option.id
                ? 'border-accent bg-accent-subtle text-accent'
                : 'border-border bg-background text-foreground-secondary hover:border-border-strong',
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      <Button type="button" variant="outline" size="sm" className="w-full" onClick={handleGoogleClick}>
        <GoogleLogo />
        Sign up with Google
      </Button>

      <AuthDivider />

      <div>
        <label htmlFor="reg-name" className="mb-1 block text-xs font-semibold text-foreground">
          Full Name
        </label>
        <div className="relative">
          <User
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted"
            aria-hidden="true"
          />
          <Input
            id="reg-name"
            placeholder="Rohan Mehta"
            className="h-9 pl-9"
            {...register('fullName')}
          />
        </div>
        {errors.fullName && <p className="mt-1 text-xs text-status-urgent-fg">{errors.fullName}</p>}
      </div>

      <div>
        <label htmlFor="reg-email" className="mb-1 block text-xs font-semibold text-foreground">
          Email Address
        </label>
        <div className="relative">
          <Mail
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted"
            aria-hidden="true"
          />
          <Input
            id="reg-email"
            type="email"
            placeholder="you@example.com"
            className="h-9 pl-9"
            {...register('email')}
          />
        </div>
        {errors.email && <p className="mt-1 text-xs text-status-urgent-fg">{errors.email}</p>}
      </div>

      <div>
        <label htmlFor="reg-password" className="mb-1 block text-xs font-semibold text-foreground">
          Password
        </label>
        <div className="relative">
          <Lock
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted"
            aria-hidden="true"
          />
          <Input
            id="reg-password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Min. 8 characters"
            className="h-9 pl-9 pr-10"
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

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        <UserPlus className="h-4 w-4" />
        {isSubmitting ? 'Creating account...' : 'Create Account'}
      </Button>

      <p className="text-center text-xs text-foreground-muted">
        Already registered?{' '}
        {onSwitchMode ? (
          <button
            type="button"
            onClick={onSwitchMode}
            className="font-medium text-accent hover:underline"
          >
            Sign in
          </button>
        ) : (
          <Link href="/login" className="font-medium text-accent hover:underline">
            Sign in
          </Link>
        )}
      </p>
    </form>
  );
}
