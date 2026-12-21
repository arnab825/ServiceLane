import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { EstimateItemType, JobCardStatus } from '@prisma/client';
import { calculateEstimateTotals, canTransitionJobCard } from './repair-lifecycle';

describe('repair-lifecycle state machine', () => {
  it('allows valid sequential repair transitions', () => {
    assert.equal(canTransitionJobCard(JobCardStatus.OPEN, JobCardStatus.INSPECTING), true);
    assert.equal(
      canTransitionJobCard(JobCardStatus.INSPECTING, JobCardStatus.ESTIMATE_PENDING),
      true,
    );
    assert.equal(
      canTransitionJobCard(JobCardStatus.ESTIMATE_PENDING, JobCardStatus.APPROVED),
      true,
    );
    assert.equal(canTransitionJobCard(JobCardStatus.APPROVED, JobCardStatus.IN_PROGRESS), true);
    assert.equal(
      canTransitionJobCard(JobCardStatus.IN_PROGRESS, JobCardStatus.QUALITY_CHECK),
      true,
    );
    assert.equal(
      canTransitionJobCard(JobCardStatus.QUALITY_CHECK, JobCardStatus.READY_FOR_PICKUP),
      true,
    );
    assert.equal(
      canTransitionJobCard(JobCardStatus.READY_FOR_PICKUP, JobCardStatus.DELIVERED),
      true,
    );
  });

  it('blocks illegal transitions like OPEN -> DELIVERED', () => {
    assert.equal(canTransitionJobCard(JobCardStatus.OPEN, JobCardStatus.DELIVERED), false);
    assert.equal(canTransitionJobCard(JobCardStatus.OPEN, JobCardStatus.IN_PROGRESS), false);
    assert.equal(canTransitionJobCard(JobCardStatus.DELIVERED, JobCardStatus.OPEN), false);
    assert.equal(canTransitionJobCard(JobCardStatus.CANCELLED, JobCardStatus.APPROVED), false);
  });
});

describe('calculateEstimateTotals', () => {
  it('computes subtotal, tax, discount, and grand total accurately server-side', () => {
    const result = calculateEstimateTotals([
      {
        itemType: EstimateItemType.PART,
        description: 'Front Brake Pad Set',
        quantity: 1,
        unitPrice: 3200,
        taxRatePct: 18,
      },
      {
        itemType: EstimateItemType.LABOR,
        description: 'Brake Service & Bleed',
        quantity: 1,
        unitPrice: 1200,
        taxRatePct: 18,
      },
      {
        itemType: EstimateItemType.DISCOUNT,
        description: 'First Visit Discount',
        quantity: 1,
        unitPrice: 200,
        taxRatePct: 0,
      },
    ]);

    assert.equal(result.subtotal, 4400);
    assert.equal(result.taxTotal, 792);
    assert.equal(result.discountTotal, 200);
    assert.equal(result.grandTotal, 4992);
  });

  it('never returns a negative grand total', () => {
    const result = calculateEstimateTotals([
      {
        itemType: EstimateItemType.PART,
        description: 'Small Clip',
        quantity: 1,
        unitPrice: 100,
        taxRatePct: 0,
      },
      {
        itemType: EstimateItemType.DISCOUNT,
        description: 'Oversized Credit',
        quantity: 1,
        unitPrice: 500,
        taxRatePct: 0,
      },
    ]);

    assert.equal(result.grandTotal, 0);
  });
});
