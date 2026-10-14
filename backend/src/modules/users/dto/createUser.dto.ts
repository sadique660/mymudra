import { z } from "zod";

export const CreateUserSchema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(6).max(100).optional(), // Optional, will be generated
    phone: z.string().min(7).max(20).optional(),
    dob: z.string().optional(), // accept ISO string; will parse to Date and format as YYYYMMDD
    roleName: z.enum(["ADMIN", "SUPERVISOR", "SENIOR", "TELECALLER", "FIELD_AGENT"]).optional().default("TELECALLER"),
    workLocationId: z.string().uuid().optional(), // Work location where user is appointed - optional for some roles like admin
});

// Admin/web password change: keep stricter minimum length
export const ChangePasswordSchema = z.object({
    newPassword: z.string().min(6).max(100),
});

// Mobile password change: allow 4+ characters (PIN-style passwords)
export const MobileChangePasswordSchema = z.object({
    newPassword: z.string().min(4).max(100),
});

export type ChangePasswordInput = z.infer<typeof ChangePasswordSchema>;
export type MobileChangePasswordInput = z.infer<typeof MobileChangePasswordSchema>;

export type CreateUserInput = z.infer<typeof CreateUserSchema>;
