import { z } from 'zod';

export const SUPPORT_ENQUIRY_CATEGORIES = [
  'Account and Registration',
  'Vehicle Management',
  'Bookings and Appointments',
  'Repair Estimates and Approvals',
  'Payments and Invoices',
  'Workshop Registration',
  'Workshop Operations',
  'Security and Privacy',
  'General Enquiry',
] as const;

export const ALLOWED_ATTACHMENT_MIMES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
] as const;

export const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;

export const contactEnquirySchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name').max(100),
  email: z.string().trim().email('Please enter a valid email address'),
  userType: z.enum(['VEHICLE_OWNER', 'WORKSHOP']),
  category: z.string().trim().min(2, 'Please select an enquiry category').max(80),
  subject: z.string().trim().min(4, 'Subject must be at least 4 characters').max(120),
  description: z
    .string()
    .trim()
    .min(12, 'Please share a bit more detail (at least 12 characters)')
    .max(2000),
  bookingRef: z.string().trim().max(64).optional(),
  attachment: z
    .object({
      name: z.string().trim().min(1).max(200),
      mimeType: z.enum(ALLOWED_ATTACHMENT_MIMES),
      sizeBytes: z.number().int().positive().max(MAX_ATTACHMENT_BYTES),
    })
    .optional(),
});

export type ContactEnquiryInput = z.infer<typeof contactEnquirySchema>;
