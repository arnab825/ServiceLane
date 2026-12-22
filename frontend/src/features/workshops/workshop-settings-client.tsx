'use client';

import * as React from 'react';
import { Building2, CheckCircle2, MapPin, ShieldCheck, Wrench } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { garageFetch } from '@/lib/garage-api';

export function WorkshopSettingsClient() {
  const [name, setName] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [city, setCity] = React.useState('');
  const [taxNumber, setTaxNumber] = React.useState('');
  const [saved, setSaved] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    garageFetch<{
      data?: { name?: string; phone?: string | null; taxNumber?: string | null };
      name?: string;
      phone?: string | null;
      taxNumber?: string | null;
    }>('/workshop/settings')
      .then((res) => {
        if (!active) return;
        const s = res?.data ?? res;
        if (s?.name) setName(s.name);
        if (s?.phone) setPhone(s.phone);
        if (s?.taxNumber) setTaxNumber(s.taxNumber);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    try {
      await garageFetch('/workshop/settings', {
        method: 'PATCH',
        body: JSON.stringify({ name, phone, taxNumber }),
      });
      setSaved(true);
      window.setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save workshop settings.');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
            Workshop Portal · Owner Only
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-[-0.025em] md:text-3xl">
            Workshop Settings
          </h1>
          <p className="mt-1 text-sm text-foreground-secondary">
            Configure workshop profile, branches, service catalog, pricing, and booking policies.
          </p>
        </div>
        <Badge variant="accent" className="self-start sm:self-auto">
          <ShieldCheck className="mr-1 h-3.5 w-3.5" />
          WORKSHOP_OWNER
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Building2 className="h-4 w-4 text-accent" />
              Workshop Profile &amp; Verification Details
            </CardTitle>
            <CardDescription>
              Restricted strictly to Workshop Owners; hidden from Technicians.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Workshop Name</label>
                  <Input
                    placeholder="Apex Independent Garage"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Business Phone</label>
                  <Input
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Primary City</label>
                  <Input
                    placeholder="Kolkata"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">GST / Tax Number</label>
                  <Input
                    placeholder="22AAAAA0000A1Z5"
                    value={taxNumber}
                    onChange={(e) => setTaxNumber(e.target.value)}
                    className="font-mono uppercase"
                  />
                </div>
              </div>

              {error && (
                <p className="rounded-lg bg-status-urgent-bg px-3 py-2 text-xs font-medium text-status-urgent-fg">
                  {error}
                </p>
              )}

              {saved && (
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-status-pass-fg">
                  <CheckCircle2 className="h-4 w-4" />
                  Workshop settings updated.
                </p>
              )}

              <div>
                <Button type="submit" size="sm">
                  Save Settings
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-4 lg:col-span-5">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPin className="h-4 w-4 text-accent" />
                Branches
              </CardTitle>
              <CardDescription>Multi-location bay capacity and operating hours.</CardDescription>
            </CardHeader>
            <CardContent className="text-xs text-foreground-secondary">
              Primary branch configuration is active. Additional branches inherit workshop verification status.
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Wrench className="h-4 w-4 text-accent" />
                Service Catalog &amp; Pricing
              </CardTitle>
              <CardDescription>Base labor rates, durations, and inspection checklists.</CardDescription>
            </CardHeader>
            <CardContent className="text-xs text-foreground-secondary">
              Manage service categories offered to vehicle owners during online slot booking.
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
