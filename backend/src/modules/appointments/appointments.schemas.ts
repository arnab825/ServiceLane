import { z } from 'zod';

export const availabilityQuerySchema = z.object({
  branchId: z.string().uuid('Valid branchId is required'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
});

export const createAppointmentSchema = z.object({
  branchId: z.string().uuid('Valid branchId is required'),
  vehicleId: z.string().uuid('Valid vehicleId is required'),
  serviceId: z.string().uuid().optional(),
  scheduledStart: z.string().datetime('scheduledStart must be ISO 8601 UTC timestamp'),
  durationMinutes: z.coerce.number().int().min(30).max(480).default(60),
  customerNotes: z.string().trim().max(1000).optional(),
});

export const rescheduleAppointmentSchema = z.object({
  scheduledStart: z.string().datetime('scheduledStart must be ISO 8601 UTC timestamp'),
  durationMinutes: z.coerce.number().int().min(30).max(480).default(60),
});

export const cancelAppointmentSchema = z.object({
  reason: z.string().trim().max(500).optional(),
});

export type AvailabilityQuery = z.infer<typeof availabilityQuerySchema>;
export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;
export type RescheduleAppointmentInput = z.infer<typeof rescheduleAppointmentSchema>;
export type CancelAppointmentInput = z.infer<typeof cancelAppointmentSchema>;
