// src/modules/client-logins/mobile/clientLogin.dto.ts
import { z } from "zod";

/**
 * Schema for creating a client login from mobile app
 * Mobile apps may have different requirements/validations
 */
export const CreateClientLoginSchema = z.object({
  leadId: z.string().uuid("Lead ID must be a valid UUID"),
  clientName: z.string().min(2, "Client name must be at least 2 characters"),
  bankLocation: z.string().optional(),
  loseNo: z.string().optional(),
  loginDate: z.string().datetime().optional(),
  loginAmount: z.number().positive().optional(),
  disbAmount: z.number().positive().optional(),
  roi: z.number().positive().optional().nullable(),
  tenure: z.number().int().positive().optional(),
  disbursedDate: z.string().datetime().optional(),
  smName: z.string().optional(),
  insuranceAmount: z.number().positive().optional(),
  insuranceName: z.string().optional(),
  customerDocuments: z.array(z.string()).optional(),
  emiStartDate: z.string().datetime().optional(),
  emiEndDate: z.string().datetime().optional(),
  rejectRemark: z.string().optional().nullable(),
});

/**
 * Schema for updating a client login from mobile app
 */
export const UpdateClientLoginSchema = z.object({
  clientName: z.string().min(2).optional(),
  bankLocation: z.string().optional(),
  loseNo: z.string().optional(),
  loginDate: z.string().datetime().optional(),
  loginAmount: z.number().positive().optional(),
  disbAmount: z.number().positive().optional(),
  roi: z.number().positive().optional().nullable(),
  tenure: z.number().int().positive().optional(),
  disbursedDate: z.string().datetime().optional(),
  smName: z.string().optional(),
  insuranceAmount: z.number().positive().optional(),
  insuranceName: z.string().optional(),
  customerDocuments: z.array(z.string()).optional(),
  emiStartDate: z.string().datetime().optional(),
  emiEndDate: z.string().datetime().optional(),
  status: z.enum(["PENDING", "APPROVED", "REJECTED", "DISBURSED", "CLIENT_REJECTED"]).optional(),
  rejectRemark: z.string().optional().nullable(),
  remarks: z.string().optional().nullable(),
});

export type CreateClientLoginInput = z.infer<typeof CreateClientLoginSchema>;
export type UpdateClientLoginInput = z.infer<typeof UpdateClientLoginSchema>;
