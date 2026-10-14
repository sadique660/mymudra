import { z } from "zod";

export const CreateLoanTypeSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().optional(),
});

export type CreateLoanTypeInput = z.infer<typeof CreateLoanTypeSchema>;

export const UpdateLoanTypeSchema = CreateLoanTypeSchema.partial().extend({
  isActive: z.boolean().optional(),
});

export type UpdateLoanTypeInput = z.infer<typeof UpdateLoanTypeSchema>;
