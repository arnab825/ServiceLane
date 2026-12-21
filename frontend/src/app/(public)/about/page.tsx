import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';

export const metadata = { title: 'About' };

const PRINCIPLES = [
  {
    title: 'Independent workshops stay independent',
    description:
      'Garages keep their own profile, pricing transparency, and customer relationships instead of disappearing behind a generic aggregator brand.',
  },
  {
    title: 'Evidence before expense',
    description:
      'Repair recommendations are structured around measurable inspections and photos so vehicle owners make informed decisions calmly.',
  },
  {
    title: 'Honest data & clear labels',
    description:
      'We clearly distinguish demonstration previews from verified live records—no fabricated reviews or inflated metrics.',
  },
  {
    title: 'Browser-first accessibility',
    description:
      'One responsive web application serves customers on phones, advisors on desktops, and technicians on bay tablets without app installs.',
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-12 md:px-6 lg:px-8 lg:py-16">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
            About ServiceLane
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-foreground md:text-4xl">
            Built to bring engineering clarity to everyday car repair.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-foreground-secondary">
            Finding a reliable independent garage should not feel like a gamble, and running one
            should not require expensive enterprise software or paper registers. ServiceLane unites
            public discovery with structured, role-based workshop operations in one web platform.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/workshops" className={buttonVariants({ variant: 'primary' })}>
              Explore Directory
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/#contact" className={buttonVariants({ variant: 'outline' })}>
              Contact Us
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative aspect-[4/3] w-full">
            <Image
              src="/images/about-team.jpg"
              alt="Stylized 3D illustration of a workshop owner, service advisor, and technician standing together beside a car"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="rounded-xl object-contain mix-blend-multiply dark:mix-blend-normal"
            />
          </div>
        </div>
      </div>

      <div className="mt-16 grid gap-6 md:grid-cols-2">
        {PRINCIPLES.map((item) => (
          <div key={item.title} className="rounded-2xl border border-border bg-surface p-6">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-accent" />
              <h2 className="font-display text-lg font-semibold text-foreground">{item.title}</h2>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-foreground-secondary">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
