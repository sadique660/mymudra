import { z } from "zod";

export const CreateSMInputSchema = z.object({
  name: z.string().min(1),
  email: z.string().optional(),
  phone: z.string().optional(),
});

export const UpdateSMInputSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
});

export type CreateSMInput = z.infer<typeof CreateSMInputSchema>;
export type UpdateSMInput = z.infer<typeof UpdateSMInputSchema>;
