import { z } from "zod";

export const CreateWorkLocationSchema = z.object({
  name: z.string().min(2).max(100),
  address: z.string().min(5).max(500).optional(),
  city: z.string().min(2).max(100).optional(),
  state: z.string().min(2).max(100).optional(),
  pincode: z.string().min(4).max(10).optional(),
  country: z.string().min(2).max(100).optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  isActive: z.boolean().optional(),
});

export const UpdateWorkLocationSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  address: z.string().min(5).max(500).optional(),
  city: z.string().min(2).max(100).optional(),
  state: z.string().min(2).max(100).optional(),
  pincode: z.string().min(4).max(10).optional(),
  country: z.string().min(2).max(100).optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  isActive: z.boolean().optional(),
});

export type CreateWorkLocationInput = z.infer<typeof CreateWorkLocationSchema>;
export type UpdateWorkLocationInput = z.infer<typeof UpdateWorkLocationSchema>;
