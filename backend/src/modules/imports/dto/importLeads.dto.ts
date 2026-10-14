import { z } from "zod";

export const ImportLeadsSchema = z.object({
  file: z.string(), // Base64 or file path
  format: z.enum(["csv", "xlsx"]).default("csv"),
});

export type ImportLeadsInput = z.infer<typeof ImportLeadsSchema>;

export const LeadRowSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  phone: z.string().min(7, "Phone must be at least 7 digits").max(20),
  address: z.string().min(1, "Address is required"),
  city: z.string().min(1, "City is required"),
  // Optional fields for bulk import
  lastName: z.string().optional(),
  email: z.string().email().optional(),
  secondaryPhone: z.string().min(7).max(20).optional(), // Optional secondary phone
  state: z.string().optional(),
  pincode: z.string().optional(),
});

export type LeadRow = z.infer<typeof LeadRowSchema>;
