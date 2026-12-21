import { z } from 'zod';

export const createJobCardSchema = z.object({
  branchId: z.string().uuid(),
  appointmentId: z.string().uuid().optional(),
  customerProfileId: z.string().uuid(),
  vehicleId: z.string().uuid(),
  assignedTechnicianId: z.string().uuid().optional(),
  odometerInKm: z.coerce.number().int().min(0).max(2000000).optional(),
  fuelLevel: z.string().trim().max(32).optional(),
  customerComplaint: z.string().trim().min(4).max(1500),
  intakeNotes: z.string().trim().max(1500).optional(),
});

export const transitionJobCardSchema = z.object({
  status: z.enum([
    'OPEN',
    'INSPECTING',
    'ESTIMATE_PENDING',
    'APPROVED',
    'PARTIALLY_APPROVED',
    'DECLINED',
    'IN_PROGRESS',
    'WAITING_FOR_PARTS',
    'QUALITY_CHECK',
    'READY_FOR_PICKUP',
    'DELIVERED',
    'CANCELLED',
  ]),
});

export const inspectionItemInputSchema = z.object({
  category: z.string().trim().min(2).max(60),
  itemName: z.string().trim().min(2).max(100),
  rating: z.enum(['PASS', 'ATTENTION', 'URGENT', 'NA']),
  measurement: z.string().trim().max(100).optional(),
  notes: z.string().trim().max(500).optional(),
  photoKeys: z.array(z.string().trim().max(255)).max(6).default([]),
});

export const submitInspectionSchema = z.object({
  summary: z.string().trim().max(1000).optional(),
  items: z.array(inspectionItemInputSchema).min(1),
});

export const createEstimateSchema = z.object({
  advisorNotes: z.string().trim().max(1000).optional(),
  currency: z.string().trim().length(3).default('INR'),
  items: z
    .array(
      z.object({
        itemType: z.enum(['PART', 'LABOR', 'CONSUMABLE', 'FEE', 'DISCOUNT']),
        description: z.string().trim().min(2).max(200),
        quantity: z.coerce.number().positive().max(1000),
        unitPrice: z.coerce.number().min(0).max(10000000),
        taxRatePct: z.coerce.number().min(0).max(100).default(0),
      }),
    )
    .min(1),
});

export const updatePaymentStatusSchema = z.object({
  amount: z.coerce.number().positive().max(10000000),
  method: z.enum(['CASH', 'UPI', 'CARD', 'BANK_TRANSFER', 'ONLINE', 'OTHER']),
  status: z.enum(['UNPAID', 'PARTIALLY_PAID', 'PAID', 'REFUNDED', 'VOID']),
  referenceNo: z.string().trim().max(100).optional(),
  notes: z.string().trim().max(500).optional(),
});

export const updateWorkshopSettingsSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(1000).optional(),
  phone: z.string().trim().max(30).optional(),
  email: z.string().trim().email().optional(),
  taxNumber: z.string().trim().max(40).optional(),
});

export type CreateJobCardInput = z.infer<typeof createJobCardSchema>;
export type TransitionJobCardInput = z.infer<typeof transitionJobCardSchema>;
export type SubmitInspectionInput = z.infer<typeof submitInspectionSchema>;
export type CreateEstimateInput = z.infer<typeof createEstimateSchema>;
export type UpdatePaymentStatusInput = z.infer<typeof updatePaymentStatusSchema>;
export type UpdateWorkshopSettingsInput = z.infer<typeof updateWorkshopSettingsSchema>;
