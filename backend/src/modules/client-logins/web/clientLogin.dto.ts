// src/modules/client-logins/web/clientLogin.dto.ts
import { z } from "zod";

/**
 * Schema for creating a client login (onboarding a converted lead)
 */
export const CreateClientLoginSchema = z.object({
  // Required fields
  leadId: z.string().uuid(),
  clientName: z.string().min(2),
  
  // Relations (all optional)
  loanTypeId: z.string().uuid().optional().nullable(),
  partnerBankId: z.string().uuid().optional().nullable(),
  smId: z.string().uuid().optional().nullable(),
  
  // Basic core fields allowed at creation
  bankLocation: z.string().optional().nullable(),
  loseNo: z.string().optional(),
  loginAmount: z.number().positive().optional().nullable(),
  smName: z.string().optional(),
});

/**
 * Schema for updating a client login
 */
export const UpdateClientLoginSchema = z.object({
  clientName: z.string().min(2).optional().nullable(),
  bankLocation: z.string().optional().nullable(),
  loseNo: z.string().optional().nullable(),
  loginDate: z.union([
    z.string().datetime(),
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/).transform(val => `${val}T00:00:00Z`)
  ]).optional().nullable(),
  loginAmount: z.number().positive().optional().nullable(),
  disbAmount: z.number().positive().optional().nullable(),
  roi: z.number().positive().optional().nullable(),
  tenure: z.number().int().positive().optional().nullable(),
  disbursedDate: z.union([
    z.string().datetime(),
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/).transform(val => `${val}T00:00:00Z`)
  ]).optional().nullable(),
  smName: z.string().optional().nullable(),
  insuranceAmount: z.number().positive().optional().nullable(),
  insuranceName: z.string().optional().nullable(),
  emiStartDate: z.union([
    z.string().datetime(),
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/).transform(val => `${val}T00:00:00Z`)
  ]).optional().nullable(),
  emiEndDate: z.union([
    z.string().datetime(),
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/).transform(val => `${val}T00:00:00Z`)
  ]).optional().nullable(),
  status: z.enum(["PENDING", "APPROVED", "REJECTED", "DISBURSED", "CLIENT_REJECTED"]).optional().nullable(),
  rejectRemark: z.string().optional().nullable(),
  remarks: z.string().optional().nullable()
}).superRefine((data, ctx) => {
  if (data.status === "REJECTED" || data.status === "CLIENT_REJECTED") {
    const remark = data.rejectRemark?.trim() ?? "";
    if (!remark) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["rejectRemark"],
        message: "Reject remark is required when status is REJECTED or CLIENT_REJECTED",
      });
    }
  }
});

export type CreateClientLoginInput = z.infer<typeof CreateClientLoginSchema>;
export type UpdateClientLoginInput = z.infer<typeof UpdateClientLoginSchema>;
