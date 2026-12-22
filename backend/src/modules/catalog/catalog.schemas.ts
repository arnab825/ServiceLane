import { z } from 'zod';

export const listCatalogServicesQuerySchema = z.object({
  categorySlug: z.string().trim().min(1).max(80).optional(),
  workshopId: z.string().uuid().optional(),
  search: z.string().trim().max(120).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export const createWorkshopServiceSchema = z.object({
  categoryId: z.string().uuid(),
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1000).optional(),
  basePrice: z.coerce.number().min(0).max(10000000),
  durationMinutes: z.coerce.number().int().min(15).max(1440).default(60),
  isActive: z.boolean().default(true),
});

export const updateWorkshopServiceSchema = z.object({
  categoryId: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  basePrice: z.coerce.number().min(0).max(10000000).optional(),
  durationMinutes: z.coerce.number().int().min(15).max(1440).optional(),
  isActive: z.boolean().optional(),
});

export type ListCatalogServicesQuery = z.infer<typeof listCatalogServicesQuerySchema>;
export type CreateWorkshopServiceInput = z.infer<typeof createWorkshopServiceSchema>;
export type UpdateWorkshopServiceInput = z.infer<typeof updateWorkshopServiceSchema>;
