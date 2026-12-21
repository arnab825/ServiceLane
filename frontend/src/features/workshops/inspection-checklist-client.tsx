'use client';

import * as React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, ImagePlus, Sparkles, X } from 'lucide-react';
import { garageFetch } from '@/lib/garage-api';
import { DemoContentBanner } from '@/components/shared/async-states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type Rating = 'PASS' | 'ATTENTION' | 'URGENT';

interface ChecklistRow {
  id: string;
  itemName: string;
  category: string;
  rating: Rating;
  notes: string;
}

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp'];

export function InspectionChecklistClient() {
  const [rows, setRows] = React.useState<ChecklistRow[]>([
    { id: '1', itemName: 'Front Brake Pads', category: 'Brakes', rating: 'ATTENTION', notes: '3.4 mm remaining' },
    { id: '2', itemName: 'Engine Oil & Filter', category: 'Engine', rating: 'PASS', notes: 'Level & condition normal' },
    { id: '3', itemName: 'Rear Tyres (Inner Edge)', category: 'Tyres', rating: 'URGENT', notes: '2.1 mm tread depth' },
  ]);
  const [uploadError, setUploadError] = React.useState<string | null>(null);
  const [selectedFiles, setSelectedFiles] = React.useState<Array<{ name: string; url: string }>>([]);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [aiSummary, setAiSummary] = React.useState<string | null>(null);
  const [aiLoading, setAiLoading] = React.useState(false);

  async function handleGenerateAiSummary() {
    setAiLoading(true);
    setAiSummary(null);
    try {
      const res = await garageFetch<{
        data?: { customerSummary?: string; summary?: string };
        customerSummary?: string;
        summary?: string;
      }>('/ai/inspection-summary', {
        method: 'POST',
        body: JSON.stringify({
          items: rows.map((item) => ({
            itemName: item.itemName,
            rating: item.rating,
            notes: item.notes,
          })),
        }),
      });
      const payload = res?.data ?? res;
      setAiSummary(
        payload?.customerSummary ?? payload?.summary ?? 'AI inspection summary generated.',
      );
    } catch (err) {
      setAiSummary(
        err instanceof Error ? err.message : 'Sign in as a workshop member to generate AI summary.',
      );
    } finally {
      setAiLoading(false);
    }
  }
  const [submitted, setSubmitted] = React.useState(false);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_MIME.includes(file.type)) {
      setUploadError('Only JPEG, PNG, or WebP images are permitted.');
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setUploadError('Inspection photo must be 5 MB or smaller.');
      return;
    }
    setUploadError(null);
    setSelectedFiles((prev) => [
      ...prev,
      {
        name: `${file.name} (${Math.round(file.size / 1024)} KB)`,
        url: URL.createObjectURL(file),
      },
    ]);
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
          Workshop Portal · Bay View
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-[-0.025em] md:text-3xl">
          Digital Vehicle Inspection
        </h1>
        <p className="mt-1 text-sm text-foreground-secondary">
          Tablet-friendly checklist with ≥44px touch targets and MIME/size-validated image uploads.
        </p>
      </div>

      <DemoContentBanner text="Interactive checklist preview — persists to POST /api/v1/workshop/job-cards/:id/inspections." />

      <div className="space-y-4">
        {rows.map((row) => (
          <Card key={row.id}>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base">{row.itemName}</CardTitle>
                  <CardDescription>{row.category}</CardDescription>
                </div>
                <Badge
                  variant={
                    row.rating === 'PASS'
                      ? 'pass'
                      : row.rating === 'ATTENTION'
                        ? 'attention'
                        : 'urgent'
                  }
                >
                  {row.rating}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { value: 'PASS', label: 'Pass', Icon: CheckCircle2 },
                    { value: 'ATTENTION', label: 'Attention', Icon: AlertTriangle },
                    { value: 'URGENT', label: 'Urgent', Icon: AlertCircle },
                  ] as const
                ).map(({ value, label, Icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() =>
                      setRows((prev) =>
                        prev.map((item) => (item.id === row.id ? { ...item, rating: value } : item)),
                      )
                    }
                    className={cn(
                      'flex h-11 items-center justify-center gap-1.5 rounded-lg border text-xs font-semibold transition-colors',
                      row.rating === value
                        ? value === 'PASS'
                          ? 'border-status-pass-fg bg-status-pass-bg text-status-pass-fg'
                          : value === 'ATTENTION'
                            ? 'border-status-attention-fg bg-status-attention-bg text-status-attention-fg'
                            : 'border-status-urgent-fg bg-status-urgent-bg text-status-urgent-fg'
                        : 'border-border bg-background text-foreground-secondary',
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </button>
                ))}
              </div>
              <Input
                value={row.notes}
                onChange={(e) =>
                  setRows((prev) =>
                    prev.map((item) => (item.id === row.id ? { ...item, notes: e.target.value } : item)),
                  )
                }
                placeholder="Measurement or technician observation..."
              />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ImagePlus className="h-4 w-4 text-accent" />
            Inspection Photo Evidence
          </CardTitle>
          <CardDescription>Validates JPEG/PNG/WebP up to 5 MB before storage upload.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="block w-full cursor-pointer text-xs text-foreground-secondary file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-accent-subtle file:px-3 file:py-2 file:text-xs file:font-semibold file:text-accent hover:file:bg-accent/20"
          />
          {uploadError && <p className="text-xs text-status-urgent-fg">{uploadError}</p>}
          {selectedFiles.length > 0 && (
            <div className="flex flex-wrap gap-3 pt-1">
              {selectedFiles.map((file) => (
                <div
                  key={file.url}
                  className="group relative overflow-hidden rounded-xl border border-border bg-surface-muted p-1.5"
                >
                  <button
                    type="button"
                    aria-label={`Remove ${file.name}`}
                    onClick={() =>
                      setSelectedFiles((prev) => prev.filter((item) => item.url !== file.url))
                    }
                    className="absolute right-2.5 top-2.5 z-10 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-black/70 text-white transition-colors hover:bg-status-urgent-fg"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewUrl(file.url)}
                    className="block cursor-pointer"
                    title="Click to zoom"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={file.url}
                      alt={file.name}
                      className="h-24 w-32 rounded-lg object-cover transition-transform group-hover:scale-[1.02]"
                    />
                  </button>
                  <p className="mt-1 max-w-[128px] truncate font-mono text-[10px] text-foreground-secondary">
                    {file.name}
                  </p>
                </div>
              ))}
            </div>
          )}

          {previewUrl && (
            <div
              onClick={() => setPreviewUrl(null)}
              className="fixed inset-0 z-50 flex cursor-pointer items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Inspection evidence full view"
                className="max-h-[85vh] max-w-[90vw] rounded-xl border border-border object-contain shadow-2xl"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            {submitted ? (
              <span className="text-xs font-medium text-status-pass-fg">
                Inspection validated and ready for advisor review.
              </span>
            ) : (
              <span />
            )}
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={handleGenerateAiSummary}
                disabled={aiLoading}
              >
                <Sparkles className="h-4 w-4" />
                {aiLoading ? 'Summarizing...' : 'AI Customer Summary'}
              </Button>
              <Button size="md" onClick={() => setSubmitted(true)}>
                Submit Inspection
              </Button>
            </div>
          </div>

          {aiSummary && (
            <div className="rounded-lg border border-border bg-surface-muted px-3 py-2.5 text-xs text-foreground-secondary">
              {aiSummary}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
