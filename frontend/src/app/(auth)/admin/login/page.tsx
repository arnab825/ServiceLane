import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Shield } from 'lucide-react';
import { AdminLoginForm } from '@/features/admin/admin-login-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export const metadata = { title: 'Admin Sign In' };

export default function AdminLoginPage() {
  return (
    <div className="relative flex min-h-[calc(100vh-68px)] w-full items-center justify-center overflow-hidden px-4 py-12 md:py-16">
      {/* Background image from public/images */}
      <Image
        src="/images/hero-car.jpg"
        alt="Modern vehicle inside a ServiceLane automotive bay"
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      {/* Subtle theme-aware scrim so image stays visible and card stays crisp */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[#f5f4f0]/60 backdrop-blur-[2px] dark:bg-[#171a20]/70"
      />

      <div className="relative z-10 w-full max-w-md">
        <Card className="border-border/80 bg-surface/95 shadow-[var(--shadow-float)] backdrop-blur-md">
          <CardHeader>
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl border border-accent/20 bg-accent-subtle text-accent">
              <Shield className="h-5 w-5" aria-hidden="true" />
            </div>
            <CardTitle>Admin Operations Sign In</CardTitle>
            <CardDescription>
              Authorized internal team access only. Google/social authentication is disabled for
              administrator accounts.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <AdminLoginForm />
            <div className="border-t border-border pt-3 text-center">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground-secondary hover:text-foreground"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to ServiceLane
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
