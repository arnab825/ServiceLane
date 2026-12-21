'use client';

import * as React from 'react';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { AlertCircle, CheckCircle2, Loader2, Paperclip, Send, X } from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import {
  ALLOWED_ATTACHMENT_MIMES,
  MAX_ATTACHMENT_BYTES,
  SUPPORT_ENQUIRY_CATEGORIES,
  contactEnquirySchema,
  type ContactEnquiryInput,
} from '@/schemas/contact.schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

interface SupportEnquiryResponse {
  id: string;
  referenceCode: string;
  status: string;
  createdAt: string;
}

export function ContactForm({ defaultCategory }: { defaultCategory?: string }) {
  const [formErrors, setFormErrors] = React.useState<Record<string, string>>({});
  const [attachment, setAttachment] = React.useState<ContactEnquiryInput['attachment']>(undefined);
  const [attachmentError, setAttachmentError] = React.useState<string | null>(null);
  const [createdRef, setCreatedRef] = React.useState<SupportEnquiryResponse | null>(null);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const { register, handleSubmit, reset } = useForm<ContactEnquiryInput>({
    defaultValues: {
      name: '',
      email: '',
      userType: 'VEHICLE_OWNER',
      category: defaultCategory ?? SUPPORT_ENQUIRY_CATEGORIES[0],
      subject: '',
      description: '',
      bookingRef: '',
    },
  });

  const mutation = useMutation({
    mutationFn: (payload: ContactEnquiryInput) =>
      apiRequest<SupportEnquiryResponse>('/support/enquiries', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: (data) => {
      setSubmitError(null);
      setCreatedRef(data);
      setAttachment(undefined);
      toast.success(`Support enquiry submitted (${data.referenceCode})`);
      reset();
    },
    onError: (err) => {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to reach the support API. Please try again later.';
      setSubmitError(message);
      toast.error('Could not submit support enquiry');
    },
  });

  function handleAttachmentChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      setAttachment(undefined);
      setAttachmentError(null);
      return;
    }

    const isAllowed = (ALLOWED_ATTACHMENT_MIMES as readonly string[]).includes(file.type);
    if (!isAllowed) {
      setAttachmentError('Only JPEG, PNG, WebP, or PDF files are accepted.');
      event.target.value = '';
      return;
    }
    if (file.size > MAX_ATTACHMENT_BYTES) {
      setAttachmentError('Attachment must be 5 MB or smaller.');
      event.target.value = '';
      return;
    }

    setAttachmentError(null);
    setAttachment({
      name: file.name,
      mimeType: file.type as NonNullable<ContactEnquiryInput['attachment']>['mimeType'],
      sizeBytes: file.size,
    });
  }

  function onSubmit(raw: ContactEnquiryInput) {
    if (mutation.isPending) return;
    setSubmitError(null);

    const parsed = contactEnquirySchema.safeParse({
      ...raw,
      bookingRef: raw.bookingRef?.trim() ? raw.bookingRef.trim() : undefined,
      attachment,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFormErrors(nextErrors);
      return;
    }

    setFormErrors({});
    mutation.mutate(parsed.data);
  }

  if (createdRef) {
    return (
      <div className="rounded-2xl border border-status-pass-bg bg-surface p-6 shadow-[var(--shadow-card)] md:p-8">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-status-pass-bg text-status-pass-fg">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div className="space-y-2">
            <h3 className="font-display text-lg font-semibold text-foreground">
              Support enquiry submitted
            </h3>
            <p className="text-sm text-foreground-secondary">
              Your enquiry has been saved by the backend. Keep this reference code for tracking:
            </p>
            <p className="inline-block rounded-lg border border-border bg-background px-3 py-1.5 font-mono text-sm font-semibold text-foreground">
              {createdRef.referenceCode}
            </p>
            <div className="pt-2">
              <Button variant="outline" size="sm" onClick={() => setCreatedRef(null)}>
                Submit another enquiry
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-4 rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)] md:p-8"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="support-name" className="mb-1.5 block text-xs font-semibold text-foreground">
            Full Name
          </label>
          <Input id="support-name" placeholder="Your full name" {...register('name')} />
          {formErrors.name && (
            <p className="mt-1 text-xs text-status-urgent-fg">{formErrors.name}</p>
          )}
        </div>

        <div>
          <label htmlFor="support-email" className="mb-1.5 block text-xs font-semibold text-foreground">
            Email Address
          </label>
          <Input
            id="support-email"
            type="email"
            placeholder="you@example.com"
            {...register('email')}
          />
          {formErrors.email && (
            <p className="mt-1 text-xs text-status-urgent-fg">{formErrors.email}</p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="support-user-type" className="mb-1.5 block text-xs font-semibold text-foreground">
            User Type
          </label>
          <Select id="support-user-type" {...register('userType')}>
            <option value="VEHICLE_OWNER">Vehicle Owner</option>
            <option value="WORKSHOP">Workshop</option>
          </Select>
        </div>

        <div>
          <label htmlFor="support-category" className="mb-1.5 block text-xs font-semibold text-foreground">
            Enquiry Category
          </label>
          <Select id="support-category" {...register('category')}>
            {SUPPORT_ENQUIRY_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </Select>
          {formErrors.category && (
            <p className="mt-1 text-xs text-status-urgent-fg">{formErrors.category}</p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-[1.5fr_1fr]">
        <div>
          <label htmlFor="support-subject" className="mb-1.5 block text-xs font-semibold text-foreground">
            Subject
          </label>
          <Input
            id="support-subject"
            placeholder="Brief summary of your question"
            {...register('subject')}
          />
          {formErrors.subject && (
            <p className="mt-1 text-xs text-status-urgent-fg">{formErrors.subject}</p>
          )}
        </div>

        <div>
          <label htmlFor="support-booking-ref" className="mb-1.5 block text-xs font-semibold text-foreground">
            Booking Reference <span className="font-normal text-foreground-muted">(Optional)</span>
          </label>
          <Input
            id="support-booking-ref"
            placeholder="e.g. JC-1042"
            className="font-mono text-xs"
            {...register('bookingRef')}
          />
        </div>
      </div>

      <div>
        <label htmlFor="support-description" className="mb-1.5 block text-xs font-semibold text-foreground">
          Detailed Description
        </label>
        <textarea
          id="support-description"
          rows={4}
          placeholder="Describe what happened or what you need help with..."
          {...register('description')}
          className="w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-foreground placeholder:text-foreground-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        />
        {formErrors.description && (
          <p className="mt-1 text-xs text-status-urgent-fg">{formErrors.description}</p>
        )}
      </div>

      <div>
        <label htmlFor="support-attachment" className="mb-1.5 block text-xs font-semibold text-foreground">
          Attachment <span className="font-normal text-foreground-muted">(Optional · JPEG, PNG, WebP, or PDF up to 5 MB)</span>
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <label
            htmlFor="support-attachment"
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border-strong bg-background px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
          >
            <Paperclip className="h-3.5 w-3.5 text-accent" />
            Choose file
          </label>
          <input
            id="support-attachment"
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.pdf"
            onChange={handleAttachmentChange}
            className="sr-only"
          />
          {attachment && (
            <span className="inline-flex items-center gap-2 rounded-lg bg-surface-muted px-2.5 py-1 font-mono text-xs text-foreground">
              {attachment.name}
              <button
                type="button"
                aria-label="Remove attachment"
                onClick={() => setAttachment(undefined)}
                className="text-foreground-muted hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          )}
        </div>
        {attachmentError && (
          <p className="mt-1 text-xs text-status-urgent-fg">{attachmentError}</p>
        )}
      </div>

      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-status-urgent-bg bg-status-urgent-bg/60 p-3 text-xs text-status-urgent-fg"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            {submitError} — No support reference was generated because the backend did not save the
            enquiry. Ensure the NestJS API and PostgreSQL database are running.
          </span>
        </div>
      )}

      <div className="flex flex-col gap-2 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-foreground-muted">
          Submits to <span className="font-mono">POST /api/v1/support/enquiries</span>.
        </p>
        <Button type="submit" size="md" disabled={mutation.isPending}>
          {mutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Submit Enquiry
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
