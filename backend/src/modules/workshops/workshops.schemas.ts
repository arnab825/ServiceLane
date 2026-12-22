import { z } from 'zod';

export const listWorkshopsQuerySchema = z.object({
  city: z.string().trim().max(80).optional(),
  categorySlug: z.string().trim().max(80).optional(),
  search: z.string().trim().max(120).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

export const createBranchSchema = z.object({
  name: z.string().trim().min(2).max(120),
  isPrimary: z.boolean().default(false),
  addressLine1: z.string().trim().min(4).max(200),
  area: z.string().trim().max(100).optional(),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().max(80).optional(),
  postalCode: z.string().trim().max(20).optional(),
  country: z.string().trim().min(2).max(4).default('IN'),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
  slotCapacity: z.coerce.number().int().min(1).max(100).default(2),
});

export const updateBranchSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  isPrimary: z.boolean().optional(),
  addressLine1: z.string().trim().min(4).max(200).optional(),
  area: z.string().trim().max(100).nullable().optional(),
  city: z.string().trim().min(2).max(80).optional(),
  state: z.string().trim().max(80).nullable().optional(),
  postalCode: z.string().trim().max(20).nullable().optional(),
  latitude: z.coerce.number().min(-90).max(90).nullable().optional(),
  longitude: z.coerce.number().min(-180).max(180).nullable().optional(),
  slotCapacity: z.coerce.number().int().min(1).max(100).optional(),
  isActive: z.boolean().optional(),
});

export type ListWorkshopsQuery = z.infer<typeof listWorkshopsQuerySchema>;
export type CreateBranchInput = z.infer<typeof createBranchSchema>;
export type UpdateBranchInput = z.infer<typeof updateBranchSchema>;
