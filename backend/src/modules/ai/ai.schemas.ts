import { z } from 'zod';

export const customerEnquirySchema = z.object({
  message: z.string().trim().min(2).max(1000),
});

export const customerIntakeSchema = z.object({
  complaint: z.string().trim().min(5).max(1500),
  vehicleMake: z.string().trim().max(60).optional(),
  vehicleModel: z.string().trim().max(60).optional(),
});

export const inspectionSummarySchema = z.object({
  items: z
    .array(
      z.object({
        itemName: z.string().trim().min(1).max(100),
        rating: z.enum(['PASS', 'ATTENTION', 'URGENT', 'NA']),
        measurement: z.string().trim().max(120).optional(),
        notes: z.string().trim().max(500).optional(),
      }),
    )
    .min(1)
    .max(60),
});

export type CustomerEnquiryInput = z.infer<typeof customerEnquirySchema>;
export type CustomerIntakeInput = z.infer<typeof customerIntakeSchema>;
export type InspectionSummaryInput = z.infer<typeof inspectionSummarySchema>;
