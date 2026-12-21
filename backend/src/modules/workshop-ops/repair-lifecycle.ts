import { EstimateItemType, JobCardStatus } from '@prisma/client';

/**
 * Explicit server-enforced repair status transition map.
 * Prevents invalid jumps (e.g., OPEN -> DELIVERED directly).
 */
export const ALLOWED_JOB_CARD_TRANSITIONS: Record<JobCardStatus, readonly JobCardStatus[]> = {
  OPEN: [JobCardStatus.INSPECTING, JobCardStatus.CANCELLED],
  INSPECTING: [JobCardStatus.ESTIMATE_PENDING, JobCardStatus.CANCELLED],
  ESTIMATE_PENDING: [
    JobCardStatus.APPROVED,
    JobCardStatus.PARTIALLY_APPROVED,
    JobCardStatus.DECLINED,
    JobCardStatus.CANCELLED,
  ],
  APPROVED: [JobCardStatus.IN_PROGRESS, JobCardStatus.WAITING_FOR_PARTS, JobCardStatus.CANCELLED],
  PARTIALLY_APPROVED: [
    JobCardStatus.IN_PROGRESS,
    JobCardStatus.WAITING_FOR_PARTS,
    JobCardStatus.CANCELLED,
  ],
  DECLINED: [JobCardStatus.ESTIMATE_PENDING, JobCardStatus.CANCELLED],
  IN_PROGRESS: [JobCardStatus.WAITING_FOR_PARTS, JobCardStatus.QUALITY_CHECK],
  WAITING_FOR_PARTS: [JobCardStatus.IN_PROGRESS, JobCardStatus.CANCELLED],
  QUALITY_CHECK: [JobCardStatus.READY_FOR_PICKUP, JobCardStatus.IN_PROGRESS],
  READY_FOR_PICKUP: [JobCardStatus.DELIVERED],
  DELIVERED: [],
  CANCELLED: [],
};

export function canTransitionJobCard(from: JobCardStatus, to: JobCardStatus): boolean {
  return ALLOWED_JOB_CARD_TRANSITIONS[from].includes(to);
}

export interface EstimateLineInput {
  itemType: EstimateItemType;
  description: string;
  quantity: number;
  unitPrice: number;
  taxRatePct: number;
}

export interface CalculatedEstimateTotals {
  lines: Array<EstimateLineInput & { lineTotal: number; lineTax: number }>;
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  grandTotal: number;
}

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Pure server-side estimate pricing calculation.
 * Never trusts client-supplied subtotals, tax amounts, or grand totals.
 */
export function calculateEstimateTotals(items: EstimateLineInput[]): CalculatedEstimateTotals {
  let subtotal = 0;
  let discountTotal = 0;
  let taxTotal = 0;

  const lines = items.map((item) => {
    const base = roundCurrency(item.quantity * item.unitPrice);
    if (item.itemType === EstimateItemType.DISCOUNT) {
      discountTotal = roundCurrency(discountTotal + Math.abs(base));
      return {
        ...item,
        lineTotal: roundCurrency(-Math.abs(base)),
        lineTax: 0,
      };
    }

    const lineTax = roundCurrency((base * item.taxRatePct) / 100);
    subtotal = roundCurrency(subtotal + base);
    taxTotal = roundCurrency(taxTotal + lineTax);
    return {
      ...item,
      lineTotal: roundCurrency(base + lineTax),
      lineTax,
    };
  });

  const grandTotal = roundCurrency(Math.max(0, subtotal - discountTotal + taxTotal));
  return { lines, subtotal, discountTotal, taxTotal, grandTotal };
}
