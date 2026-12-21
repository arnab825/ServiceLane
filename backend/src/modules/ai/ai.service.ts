import { Injectable, Logger } from '@nestjs/common';
import { HfInference } from '@huggingface/inference';
import { AppointmentStatus, EstimateStatus, JobCardStatus } from '@prisma/client';
import { AuditService } from '../../audit/audit.service';
import type { AuthenticatedUser, WorkshopContext } from '../../common/types/auth.types';
import { PrismaService } from '../../prisma/prisma.service';
import type {
  CustomerEnquiryInput,
  CustomerIntakeInput,
  InspectionSummaryInput,
} from './ai.schemas';

const INTAKE_LABELS = [
  'Brake Service & Safety',
  'AC & Cabin Cooling',
  'Engine & Diagnostics',
  'Periodic Maintenance',
  'Tyres & Wheel Alignment',
  'Suspension & Steering',
];

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  /**
   * 1. Customer enquiry helper grounded strictly in real DB categories & policies.
   * Never hallucinates repair prices or diagnoses.
   */
  async answerEnquiry(user: AuthenticatedUser | undefined, input: CustomerEnquiryInput) {
    const categories = await this.prisma.serviceCategory
      .findMany({ where: { isActive: true }, select: { name: true, slug: true } })
      .catch(() => []);

    const names =
      categories.length > 0
        ? categories.map((c) => c.name).join(', ')
        : INTAKE_LABELS.join(', ');

    const geminiAnswer = await this.tryGeminiEnquiry(input.message, names);
    const q = input.message.toLowerCase();
    let answer =
      geminiAnswer ??
      'I can help with ServiceLane service categories, booking policies, and digital inspection workflows. Exact repair pricing is only issued inside an itemized workshop estimate after inspection.';
    const provider = geminiAnswer ? 'gemini-3.8-flash' : 'deterministic-fallback';

    if (!geminiAnswer) {
      if (q.includes('price') || q.includes('cost') || q.includes('quote')) {
        answer =
          'ServiceLane does not fabricate repair quotes. Book an inspection slot with a workshop to receive an itemized, versioned estimate with separated parts, labor, and taxes before approving any work.';
      } else if (q.includes('cancel') || q.includes('reschedule')) {
        answer =
          'Appointments can be rescheduled or cancelled from Customer Garage → Bookings before vehicle check-in.';
      } else if (q.includes('service') || q.includes('category')) {
        answer = `Available service categories include: ${names}.`;
      }
    }

    await this.safeAudit(user?.id, null, 'AI_ENQUIRY_HANDLED', {
      length: input.message.length,
      provider,
    });

    return {
      answer,
      provider,
      groundedInDatabase: categories.length > 0,
      requiresHumanApproval: false,
      disclaimer: 'Responses never replace a workshop inspection or authorized estimate.',
    };
  }

  /**
   * 2. Customer Intake Agent: uses Hugging Face Inference API zero-shot classification
   * when HF_API_TOKEN is set on the backend, with deterministic fallback otherwise.
   */
  async classifyIntake(user: AuthenticatedUser | undefined, input: CustomerIntakeInput) {
    const hfResult = await this.tryHuggingFaceZeroShot(input.complaint);
    const category = hfResult ?? this.keywordClassify(input.complaint);
    const provider = hfResult ? 'huggingface-inference' : 'deterministic-fallback';

    const clarificationQuestions = [
      'When did you first notice this issue (e.g., cold start, braking, highway speed)?',
      'Are any dashboard warning lights currently illuminated?',
      'Would you prefer an inspection-first slot before receiving an itemized estimate?',
    ];

    await this.safeAudit(user?.id, null, 'AI_INTAKE_CLASSIFIED', {
      provider,
      category,
    });

    return {
      suggestedCategory: category,
      provider,
      requiresHumanApproval: true,
      structuredDraft: {
        vehicle: [input.vehicleMake, input.vehicleModel].filter(Boolean).join(' ') || 'Unspecified',
        complaintSummary: input.complaint.slice(0, 240),
        suggestedAction: 'Create service request draft for customer confirmation',
      },
      clarificationQuestions,
    };
  }

  /**
   * 3. Inspection Summary Agent: converts technician findings strictly into plain language.
   * Never invents diagnoses or prices.
   */
  async summarizeInspection(
    user: AuthenticatedUser,
    ctx: WorkshopContext,
    input: InspectionSummaryInput,
  ) {
    const urgent = input.items.filter((i) => i.rating === 'URGENT');
    const attention = input.items.filter((i) => i.rating === 'ATTENTION');
    const passed = input.items.filter((i) => i.rating === 'PASS');

    const lines: string[] = [];
    if (urgent.length > 0) {
      lines.push(
        `Immediate attention recommended: ${urgent.map((i) => `${i.itemName}${i.measurement ? ` (${i.measurement})` : ''}`).join(', ')}.`,
      );
    }
    if (attention.length > 0) {
      lines.push(
        `Monitor or plan soon: ${attention.map((i) => `${i.itemName}${i.measurement ? ` (${i.measurement})` : ''}`).join(', ')}.`,
      );
    }
    if (passed.length > 0) {
      lines.push(`${passed.length} checked item(s) passed inspection.`);
    }

    const summary =
      lines.length > 0
        ? lines.join(' ')
        : 'All submitted items were marked N/A with no findings recorded.';

    await this.safeAudit(user.id, ctx.workshopId, 'AI_INSPECTION_SUMMARIZED', {
      itemCount: input.items.length,
    });

    return {
      plainLanguageSummary: summary,
      sourceItemCount: input.items.length,
      requiresHumanApproval: true,
      note: 'Review before sharing with customer. Original technician notes remain preserved.',
    };
  }

  /**
   * 4. Workshop Operations Agent: flags delayed jobs, pending approvals,
   * and potential scheduling overlaps strictly from PostgreSQL records.
   */
  async getWorkshopOpsAlerts(user: AuthenticatedUser, ctx: WorkshopContext) {
    const staleThreshold = new Date(Date.now() - 48 * 60 * 60 * 1000);

    const [delayedJobs, pendingEstimates, upcomingAppointments] = await Promise.all([
      this.prisma.jobCard.findMany({
        where: {
          workshopId: ctx.workshopId,
          status: {
            in: [
              JobCardStatus.OPEN,
              JobCardStatus.INSPECTING,
              JobCardStatus.IN_PROGRESS,
              JobCardStatus.WAITING_FOR_PARTS,
            ],
          },
          updatedAt: { lt: staleThreshold },
        },
        select: { id: true, jobNumber: true, status: true, updatedAt: true },
        take: 20,
      }),
      this.prisma.repairEstimate.findMany({
        where: { workshopId: ctx.workshopId, status: EstimateStatus.SENT },
        select: { id: true, jobCardId: true, version: true, sentAt: true },
        take: 20,
      }),
      this.prisma.appointment.findMany({
        where: {
          workshopId: ctx.workshopId,
          status: { in: [AppointmentStatus.CONFIRMED, AppointmentStatus.RESCHEDULED] },
          scheduledStart: { gte: new Date() },
        },
        orderBy: { scheduledStart: 'asc' },
        select: { id: true, branchId: true, scheduledStart: true, scheduledEnd: true },
        take: 50,
      }),
    ]);

    const conflictPairs: Array<{ firstId: string; secondId: string }> = [];
    for (let i = 0; i < upcomingAppointments.length; i++) {
      for (let j = i + 1; j < upcomingAppointments.length; j++) {
        const a = upcomingAppointments[i]!;
        const b = upcomingAppointments[j]!;
        if (
          a.branchId === b.branchId &&
          a.scheduledStart < b.scheduledEnd &&
          a.scheduledEnd > b.scheduledStart
        ) {
          conflictPairs.push({ firstId: a.id, secondId: b.id });
        }
      }
    }

    await this.safeAudit(user.id, ctx.workshopId, 'AI_OPS_ALERTS_GENERATED', {
      delayedCount: delayedJobs.length,
      pendingEstimatesCount: pendingEstimates.length,
      conflictCount: conflictPairs.length,
    });

    return {
      delayedJobs,
      pendingEstimates,
      overlappingAppointments: conflictPairs,
      requiresHumanReview: true,
    };
  }

  private async tryGeminiEnquiry(message: string, categoryNames: string): Promise<string | null> {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;

    const model = process.env.GEMINI_MODEL_ID || 'gemini-3.8-flash';
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: `You are ServiceLane's helpful vehicle service assistant. Available categories: ${categoryNames}. Never fabricate repair prices or diagnose mechanical faults as fact; recommend a workshop inspection and itemized estimate for pricing. Keep your answer concise (2-3 sentences).\n\nUser question: ${message}`,
                  },
                ],
              },
            ],
          }),
        },
      );
      if (!response.ok) return null;

      const data = (await response.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? null;
    } catch (err) {
      this.logger.warn(
        `Gemini request failed; using deterministic fallback: ${err instanceof Error ? err.message : String(err)}`,
      );
      return null;
    }
  }

  private async tryHuggingFaceZeroShot(text: string): Promise<string | null> {
    const token = process.env.HF_API_TOKEN;
    if (!token) return null;

    const model = process.env.HF_MODEL_ID || 'facebook/bart-large-mnli';
    try {
      const hf = new HfInference(token);
      const data = await hf.zeroShotClassification({
        model,
        inputs: text,
        parameters: { candidate_labels: INTAKE_LABELS },
      });
      const first = Array.isArray(data) ? data[0] : data;
      return first && 'labels' in first && Array.isArray(first.labels)
        ? (first.labels[0] ?? null)
        : null;
    } catch (err) {
      this.logger.warn(
        `Hugging Face request failed; using deterministic fallback: ${err instanceof Error ? err.message : String(err)}`,
      );
      return null;
    }
  }

  private keywordClassify(text: string): string {
    const t = text.toLowerCase();
    if (t.includes('brake') || t.includes('squeak') || t.includes('rotor')) {
      return 'Brake Service & Safety';
    }
    if (t.includes('ac') || t.includes('cool') || t.includes('vent')) {
      return 'AC & Cabin Cooling';
    }
    if (t.includes('tyre') || t.includes('tire') || t.includes('align')) {
      return 'Tyres & Wheel Alignment';
    }
    if (t.includes('suspension') || t.includes('clunk') || t.includes('steering')) {
      return 'Suspension & Steering';
    }
    if (t.includes('check engine') || t.includes('warning') || t.includes('battery')) {
      return 'Engine & Diagnostics';
    }
    return 'Periodic Maintenance';
  }

  private async safeAudit(
    actorId: string | undefined,
    workshopId: string | null,
    action: string,
    metadata: Record<string, string | number>,
  ): Promise<void> {
    await this.audit
      .record({
        actorId: actorId ?? null,
        workshopId,
        action,
        entityType: 'AiExecution',
        entityId: action,
        metadata,
      })
      .catch(() => {
        this.logger.warn(`Audit log skipped for ${action} (database unavailable).`);
      });
  }
}
