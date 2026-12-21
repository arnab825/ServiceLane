import { z } from 'zod';

export const createVehicleSchema = z.object({
  registrationNumber: z
    .string()
    .trim()
    .min(4, 'Registration number is too short')
    .max(20, 'Registration number is too long')
    .transform((v) => v.toUpperCase()),
  make: z.string().trim().min(1, 'Make is required').max(60),
  model: z.string().trim().min(1, 'Model is required').max(60),
  year: z.coerce.number().int().min(1980).max(new Date().getFullYear() + 1),
  fuelType: z.enum(['PETROL', 'DIESEL', 'CNG', 'ELECTRIC', 'HYBRID', 'OTHER']),
  vin: z.string().trim().max(32).optional(),
  odometerKm: z.coerce.number().int().min(0).max(2000000).optional(),
});

export const updateVehicleSchema = createVehicleSchema.partial();

export type CreateVehicleInput = z.infer<typeof createVehicleSchema>;
export type UpdateVehicleInput = z.infer<typeof updateVehicleSchema>;
