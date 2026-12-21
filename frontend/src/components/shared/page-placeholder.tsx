import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DemoContentBanner } from '@/components/shared/async-states';

interface PagePlaceholderProps {
  eyebrow: string;
  title: string;
  description: string;
  phase: string;
  plannedItems: string[];
}

export function PagePlaceholder({
  eyebrow,
  title,
  description,
  phase,
  plannedItems,
}: PagePlaceholderProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">{eyebrow}</p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-[-0.025em] text-foreground md:text-3xl">
            {title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-foreground-secondary">{description}</p>
        </div>
        <Badge variant="info" className="w-fit font-mono">
          {phase}
        </Badge>
      </div>

      <DemoContentBanner text="Foundation route shell ready — interactive data and workflows will be implemented in the designated phase." />

      <Card>
        <CardHeader>
          <CardTitle>Planned Capabilities</CardTitle>
          <CardDescription>
            Scope aligned with approved ServiceLane documentation (no fake backend state).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-2.5 text-sm text-foreground-secondary sm:grid-cols-2">
            {plannedItems.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 rounded-lg border border-border bg-background p-3"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
