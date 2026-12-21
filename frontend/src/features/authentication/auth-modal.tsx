'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { useUiStore } from '@/stores/ui-store';
import { ServiceLaneLogo } from '@/components/shared/service-lane-logo';
import { LoginForm, RegisterForm } from '@/features/authentication/auth-forms';
import { cn } from '@/lib/utils';

const emptySubscribe = () => () => {};

export function AuthModal() {
  const authModal = useUiStore((state) => state.authModal);
  const openAuthModal = useUiStore((state) => state.openAuthModal);
  const closeAuthModal = useUiStore((state) => state.closeAuthModal);
  const canPortal = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  React.useEffect(() => {
    if (!authModal) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') closeAuthModal();
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [authModal, closeAuthModal]);

  if (!canPortal) return null;

  return createPortal(
    <AnimatePresence>
      {authModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={
            authModal === 'login' ? 'Sign in to ServiceLane' : 'Create ServiceLane account'
          }
        >
          {/* Full-viewport dimmed & blurred backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={closeAuthModal}
            className="fixed inset-0 bg-[#0b0e13]/60 backdrop-blur-md"
            aria-hidden="true"
          />

          {/* Centered Modal Panel */}
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-[440px] overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-float)]"
          >
            <div className="max-h-[94vh] overflow-y-auto p-5 [scrollbar-width:none] md:p-6 [&::-webkit-scrollbar]:hidden">
              <div className="mb-3.5 flex items-center justify-between">
                <ServiceLaneLogo />
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={closeAuthModal}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-foreground-muted transition-colors hover:bg-surface-muted hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Mode Switcher */}
              <div className="mb-3.5 grid grid-cols-2 rounded-xl border border-border bg-background p-1">
                {(
                  [
                    { id: 'login', label: 'Sign In' },
                    { id: 'register', label: 'Create Account' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => openAuthModal(tab.id)}
                    className={cn(
                      'rounded-lg py-1.5 text-xs font-semibold transition-colors',
                      authModal === tab.id
                        ? 'bg-accent text-accent-foreground'
                        : 'text-foreground-secondary hover:text-foreground',
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="mb-3">
                <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-foreground">
                  {authModal === 'login' ? 'Welcome back' : 'Join ServiceLane'}
                </h2>
                <p className="mt-0.5 text-xs text-foreground-secondary">
                  {authModal === 'login'
                    ? 'Sign in as a vehicle owner, workshop team member.'
                    : 'Create a vehicle owner garage or register your independent workshop.'}
                </p>
              </div>

              {authModal === 'login' ? (
                <LoginForm onSwitchMode={() => openAuthModal('register')} />
              ) : (
                <RegisterForm onSwitchMode={() => openAuthModal('login')} />
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
