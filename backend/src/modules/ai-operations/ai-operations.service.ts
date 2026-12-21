import { Injectable, NotFoundException } from '@nestjs/common';
import {
  AgentApprovalStatus,
  AgentExecutionStatus,
  AppointmentStatus,
  EstimateStatus,
  JobCardStatus,
  PaymentStatus,
  Prisma,
  SupportEnquiryStatus,
  WorkshopStatus,
} from '@prisma/client';
import { AuditService } from '../../audit/audit.service';
import type { AuthenticatedUser } from '../../common/types/auth.types';
import { PrismaService } from '../../prisma/prisma.service';

export interface AgentDefinitionMeta {
  id: string;
  name: string;
  purpose: string;
  permissionScope: string;
  requiresHumanApproval: boolean;
}

export const INTERNAL_AGENTS: readonly AgentDefinitionMeta[] = [
  {
    id: 'support-triage',
    name: 'Support Triage Agent',
    purpose: 'Analyses open enquiries, detects urgent keywords, and suggests priority.',
    permissionScope: 'MANAGE_SUPPORT',
    requiresHumanApproval: false,
  },
  {
    id: 'workshop-verification',
    name: 'Workshop Verification Agent',
    purpose: 'Flags pending workshop applications missing contact or tax fields.',
    permissionScope: 'VERIFY_WORKSHOPS',
    requiresHumanApproval: true,
  },
  {
    id: 'operations-monitoring',
    name: 'Operations Monitoring Agent',
    purpose: 'Identifies stale job cards (>48h), pending approvals, and unconfirmed bookings.',
    permissionScope: 'MONITOR_BOOKINGS',
    requiresHumanApproval: false,
  },
  {
    id: 'payment-investigation',
    name: 'Payment Investigation Agent',
    purpose: 'Checks unpaid or void payment records without modifying financial balances.',
    permissionScope: 'MANAGE_PAYMENTS',
    requiresHumanApproval: true,
  },
  {
    id: 'fraud-risk',
    name: 'Fraud & Risk Detection Agent',
    purpose: 'Surfaces explainable cancellation-rate indicators for human review.',
    permissionScope: 'MONITOR_BOOKINGS',
    requiresHumanApproval: true,
  },
  {
    id: 'admin-intelligence',
    name: 'Admin Intelligence Agent',
    purpose: 'Generates concise platform health snapshots from authoritative database counts.',
    permissionScope: 'VIEW_OVERVIEW',
    requiresHumanApproval: false,
  },
] as const;

@Injectable()
export class AiOperationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async listAgents() {
    const counts = await this.prisma.agentExecution.groupBy({
      by: ['agentId'],
      _count: { id: true },
    });
    const countMap = new Map(counts.map((c) => [c.agentId, c._count.id]));

    return INTERNAL_AGENTS.map((agent) => ({
      ...agent,
      executionCount: countMap.get(agent.id) ?? 0,
    }));
  }

  async runAgent(actor: AuthenticatedUser, agentId: string) {
    const def = INTERNAL_AGENTS.find((a) => a.id === agentId);
    if (!def) throw new NotFoundException(`Unknown agent: ${agentId}`);

    const startedAt = Date.now();
    const execution = await this.prisma.agentExecution.create({
      data: {
        agentId: def.id,
        triggeredBy: actor.id,
        triggerType: 'MANUAL',
        status: AgentExecutionStatus.RUNNING,
      },
    });

    try {
      const result = await this.executeDbTool(def.id);
      const durationMs = Date.now() - startedAt;

      const updated = await this.prisma.agentExecution.update({
        where: { id: execution.id },
        data: {
          status: AgentExecutionStatus.COMPLETED,
          summary: result.summary,
          findings: result.findings as Prisma.InputJsonValue,
          durationMs,
          completedAt: new Date(),
        },
      });

      if (result.approvalRequest) {
        await this.prisma.agentApproval.create({
          data: {
            executionId: updated.id,
            agentId: def.id,
            requestedAction: result.approvalRequest.action,
            entityType: result.approvalRequest.entityType,
            entityId: result.approvalRequest.entityId,
            reason: result.approvalRequest.reason,
            evidence: result.findings as Prisma.InputJsonValue,
          },
        });
      }

      await this.audit.record({
        actorId: actor.id,
        action: 'AI_AGENT_EXECUTED',
        entityType: 'AgentExecution',
        entityId: updated.id,
        metadata: { agentId: def.id, durationMs },
      });

      return updated;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Agent execution error';
      await this.prisma.agentExecution.update({
        where: { id: execution.id },
        data: {
          status: AgentExecutionStatus.FAILED,
          errorMsg: message,
          durationMs: Date.now() - startedAt,
          completedAt: new Date(),
        },
      });
      throw err;
    }
  }

  private async executeDbTool(agentId: string): Promise<{
    summary: string;
    findings: Record<string, unknown>;
    approvalRequest?: { action: string; entityType: string; entityId: string; reason: string };
  }> {
    if (agentId === 'support-triage') {
      const open = await this.prisma.supportEnquiry.findMany({
        where: { status: SupportEnquiryStatus.OPEN },
        select: { id: true, referenceCode: true, category: true, subject: true, priority: true },
        take: 25,
      });
      const paymentFlagged = open.filter((t) =>
        `${t.category} ${t.subject}`.toLowerCase().includes('payment'),
      );
      return {
        summary: `Analysed ${open.length} open ticket(s); ${paymentFlagged.length} mention payment-related issues.`,
        findings: { openCount: open.length, paymentFlagged },
      };
    }

    if (agentId === 'workshop-verification') {
      const pending = await this.prisma.workshopProfile.findMany({
        where: { status: WorkshopStatus.PENDING_VERIFICATION },
        select: { id: true, name: true, phone: true, email: true, taxNumber: true },
        take: 25,
      });
      const incomplete = pending.filter((w) => !w.phone || !w.email || !w.taxNumber);
      const first = incomplete[0];
      return {
        summary: `Found ${pending.length} pending workshop(s); ${incomplete.length} missing phone, email, or tax details.`,
        findings: { pendingCount: pending.length, incomplete },
        ...(first
          ? {
              approvalRequest: {
                action: 'REQUEST_WORKSHOP_INFO',
                entityType: 'WorkshopProfile',
                entityId: first.id,
                reason: `Workshop "${first.name}" is missing required verification fields.`,
              },
            }
          : {}),
      };
    }

    if (agentId === 'operations-monitoring') {
      const threshold = new Date(Date.now() - 48 * 60 * 60 * 1000);
      const [staleJobs, pendingEstimates] = await Promise.all([
        this.prisma.jobCard.count({
          where: {
            status: {
              in: [JobCardStatus.OPEN, JobCardStatus.INSPECTING, JobCardStatus.IN_PROGRESS],
            },
            updatedAt: { lt: threshold },
          },
        }),
        this.prisma.repairEstimate.count({ where: { status: EstimateStatus.SENT } }),
      ]);
      return {
        summary: `Detected ${staleJobs} stale job card(s) (>48h) and ${pendingEstimates} pending customer estimate approval(s).`,
        findings: { staleJobs, pendingEstimates },
      };
    }

    if (agentId === 'payment-investigation') {
      const unpaid = await this.prisma.payment.count({ where: { status: PaymentStatus.UNPAID } });
      const voided = await this.prisma.payment.count({ where: { status: PaymentStatus.VOID } });
      return {
        summary: `Found ${unpaid} unpaid and ${voided} void payment record(s). No balances were modified.`,
        findings: { unpaid, voided },
      };
    }

    if (agentId === 'fraud-risk') {
      const cancelled = await this.prisma.appointment.count({
        where: { status: AppointmentStatus.CANCELLED },
      });
      return {
        summary: `Recorded ${cancelled} cancelled appointment(s) platform-wide for pattern review.`,
        findings: { cancelledAppointments: cancelled },
      };
    }

    // admin-intelligence
    const [customers, workshops, openSupport, pendingApprovals] = await Promise.all([
      this.prisma.customerProfile.count(),
      this.prisma.workshopProfile.count(),
      this.prisma.supportEnquiry.count({ where: { status: SupportEnquiryStatus.OPEN } }),
      this.prisma.agentApproval.count({ where: { status: AgentApprovalStatus.PENDING } }),
    ]);

    return {
      summary: `Snapshot: ${customers} customers, ${workshops} workshops, ${openSupport} open support enquiries, ${pendingApprovals} pending approvals.`,
      findings: { customers, workshops, openSupport, pendingApprovals },
    };
  }

  listExecutions() {
    return this.prisma.agentExecution.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  listApprovals() {
    return this.prisma.agentApproval.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async decideApproval(
    actor: AuthenticatedUser,
    id: string,
    decision: 'APPROVED' | 'REJECTED',
    note: string,
  ) {
    const existing = await this.prisma.agentApproval.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Approval request not found');

    const updated = await this.prisma.agentApproval.update({
      where: { id },
      data: {
        status: decision,
        decidedById: actor.id,
        decisionNote: note,
        decidedAt: new Date(),
      },
    });

    await this.audit.record({
      actorId: actor.id,
      action: `AI_APPROVAL_${decision}`,
      entityType: 'AgentApproval',
      entityId: id,
      metadata: { agentId: existing.agentId, note },
    });

    return updated;
  }
}
