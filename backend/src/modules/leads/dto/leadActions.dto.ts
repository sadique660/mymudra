import { z } from 'zod';

// Helper to parse ISO date strings flexibly
const isoDateString = z.string().refine(
  (val) => !isNaN(Date.parse(val)),
  { message: 'Invalid date format' }
);

// Add to Follow-up
export const AddToFollowUpSchema = z.object({
  leadId: z.string(),
  reason: z.string().min(1, 'Reason is required'),
  followUpDate: isoDateString,
});

export type AddToFollowUpInput = z.infer<typeof AddToFollowUpSchema>;

// Mark as Converted
export const MarkAsConvertedSchema = z.object({
  leadId: z.string(),
  remark: z.string().min(1, 'Remark is required'),
  loanTypeId: z.string().optional(), // Optional: can be loan type ID or null for "Not Sure"
});

export type MarkAsConvertedInput = z.infer<typeof MarkAsConvertedSchema>;

// Mark as Lost
export const MarkAsLostSchema = z.object({
  leadId: z.string(),
  reason: z.string().min(1, 'Reason is required'),
  availableDate: isoDateString,
});

export type MarkAsLostInput = z.infer<typeof MarkAsLostSchema>;

// Reassign for Field Visit
export const ReassignForFieldVisitSchema = z.object({
  leadId: z.string(),
  workLocationId: z.string(),
  assignedToId: z.string(), // Can be field agent or senior
  reason: z.string().min(1, 'Reason is required'),
  visitDate: isoDateString,
});

export type ReassignForFieldVisitInput = z.infer<typeof ReassignForFieldVisitSchema>;

// Reassign to Senior
export const ReassignToSeniorSchema = z.object({
  leadId: z.string(),
  workLocationId: z.string(),
  seniorId: z.string(),
  reason: z.string().min(1, 'Reason is required'),
  assignmentDate: isoDateString, // Required
});

export type ReassignToSeniorInput = z.infer<typeof ReassignToSeniorSchema>;

// Reassign to Supervisor
export const ReassignToSupervisorSchema = z.object({
  leadId: z.string(),
  workLocationId: z.string(),
  supervisorId: z.string(),
  reason: z.string().min(1, 'Reason is required'),
  assignmentDate: isoDateString, // Required
});

export type ReassignToSupervisorInput = z.infer<typeof ReassignToSupervisorSchema>;
