import { z } from "zod";

// Simplified FieldVisit DTO - Independent from leads
export const CreateFieldVisitSchema = z.object({
  // Client information
  clientFirstName: z.string().min(1, "First name is required").max(50),
  clientLastName: z.string().min(1, "Last name is required").max(50),
  clientLocation: z.string().min(3, "Location is required").max(500),
  
  // Location coordinates (GPS) - Coerce from string to number for multipart form data
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  locationString: z.string().max(200).optional(), // Place name from geocoding
  
  // Loan type from master
  loanTypeId: z.string().uuid().optional(),
  
  // Status - Free text input (e.g., "PENDING", "COMPLETED", "REJECTED", "IN_PROGRESS", etc.)
  status: z.string().min(1).max(50).optional().default("PENDING"),
});

export type CreateFieldVisitInput = z.infer<typeof CreateFieldVisitSchema>;

// Update DTO for changing status or other fields
export const UpdateFieldVisitSchema = z.object({
  status: z.enum(["PENDING", "COMPLETED", "REJECTED"]).optional(),
  clientFirstName: z.string().min(1).max(50).optional(),
  clientLastName: z.string().min(1).max(50).optional(),
  clientLocation: z.string().min(3).max(500).optional(),
  loanTypeId: z.string().uuid().optional(),
});

export type UpdateFieldVisitInput = z.infer<typeof UpdateFieldVisitSchema>;
