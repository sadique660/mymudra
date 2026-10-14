import { z } from "zod";

export const SendSmsSchema = z.object({
  to: z.string().min(7).max(20), // Phone number
  message: z.string().min(1).max(160), // SMS length limit
  type: z.enum(["PROMOTIONAL", "TRANSACTIONAL"]).default("PROMOTIONAL"),
});

export type SendSmsInput = z.infer<typeof SendSmsSchema>;
