import { z } from "zod";

export const CreatePartnerBankSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().optional(),
});

export type CreatePartnerBankInput = z.infer<typeof CreatePartnerBankSchema>;

export const UpdatePartnerBankSchema = CreatePartnerBankSchema.partial().extend({
  isActive: z.boolean().optional(),
});

export type UpdatePartnerBankInput = z.infer<typeof UpdatePartnerBankSchema>;
