import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(100),
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  accountType: z.enum(['CUSTOMER', 'WORKSHOP_OWNER']),
});

export const vehicleFormSchema = z.object({
  registrationNumber: z
    .string()
    .trim()
    .min(4, 'Enter a valid registration plate')
    .max(20)
    .transform((v) => v.toUpperCase()),
  make: z.string().trim().min(1, 'Make is required').max(60),
  model: z.string().trim().min(1, 'Model is required').max(60),
  year: z.coerce.number().int().min(1980).max(new Date().getFullYear() + 1),
  fuelType: z.enum(['PETROL', 'DIESEL', 'CNG', 'ELECTRIC', 'HYBRID', 'OTHER']),
  odometerKm: z.coerce.number().int().min(0).max(2000000).optional(),
});

export const profileFormSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(100),
  phone: z.string().trim().max(24).optional(),
  city: z.string().trim().max(80).optional(),
  address: z.string().trim().max(250).optional(),
  notificationsEnabled: z.boolean(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type VehicleFormInput = z.infer<typeof vehicleFormSchema>;
export type ProfileFormInput = z.infer<typeof profileFormSchema>;
