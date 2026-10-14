/**
 * ⚠️ DEPRECATED: This file is obsolete and should not be used.
 * 
 * Use instead:
 * - web/clientLogin.dto.ts for web application
 * - mobile/clientLogin.dto.ts for mobile application
 * 
 * This module no longer handles authentication. It handles client onboarding for converted leads.
 * See README.md for migration details.
 */

// @ts-nocheck - File deprecated
import { z } from "zod";

export const ClientLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6).max(100),
});

export type ClientLoginInput = z.infer<typeof ClientLoginSchema>;

export const CreateClientSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6).max(100),
  company: z.string().optional(),
});

export type CreateClientInput = z.infer<typeof CreateClientSchema>;
