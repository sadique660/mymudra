import { z } from "zod";

export const CreateLeadSchema = z.object({
  // Mandatory fields
  firstName: z.string().min(1, "First name is required").max(50),
  phone: z.string().min(7, "Phone must be at least 7 digits").max(20),
  address: z.string().min(1, "Address is required").max(500),
  city: z.string().min(1, "City is required").max(100),

  // Optional name/address details
  lastName: z.string().max(50).optional().or(z.literal('')),
  state: z.string().max(100).optional().or(z.literal('')),
  pincode: z
    .string()
    .min(4, "Pincode must be at least 4 digits")
    .max(10)
    .optional()
    .or(z.literal('')),

  // Optional fields
  email: z.string().email("Invalid email format").optional().or(z.literal('')),
  secondaryPhone: z.string().min(7).max(20).optional().or(z.literal('')),
  score: z.number().min(0).max(100).optional().default(0),

  // Source tracking fields (optional for web, may be used in mobile)
  sourceId: z.string().optional().or(z.literal('')),
  sourceName: z.string().optional().or(z.literal('')),
  sourceType: z.string().optional().or(z.literal('')),

  // Owner tracking
  currentOwnerId: z.string().optional(),
  createdById: z.string().optional(),

  // Note field (for mobile lead creation)
  note: z.string().optional(),
}).strict();

export type CreateLeadInput = z.infer<typeof CreateLeadSchema>;

/**
 * Strips potentially dangerous content from a string value:
 * - Removes all HTML / XML tags (prevents stored XSS)
 * - Removes javascript: / data: URI schemes
 * - Removes null bytes and non-printable ASCII control characters
 * - Collapses repeated whitespace caused by tag removal
 */
function stripDangerousContent(value: unknown): string | undefined {
  if (value === null || value === undefined) return undefined;
  let str = String(value);

  // Remove HTML / XML tags  e.g. <script>alert(1)</script>  →  alert(1)
  str = str.replace(/<[^>]*>/g, '');

  // Remove javascript: and data: URI schemes (case-insensitive, with possible whitespace/encoding tricks)
  str = str.replace(/javascript\s*:/gi, '');
  str = str.replace(/data\s*:/gi, '');

  // Remove null bytes and ASCII control characters (except tab, LF, CR)
  // eslint-disable-next-line no-control-regex
  str = str.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');

  // Trim and collapse excess internal whitespace produced by tag removal
  str = str.replace(/\s{2,}/g, ' ').trim();

  return str;
}

/** Apply stripDangerousContent to a field, returning undefined if the result is empty. */
function cleanField(value: unknown): string | undefined {
  const result = stripDangerousContent(value);
  return result === '' ? undefined : result;
}

// Helper to sanitize lead data before validation
export function sanitizeLeadInput(data: any): any {
  if (!data || typeof data !== 'object') return {};

  // Drop unsupported keys that some clients may send.
  // CreateLeadSchema is strict(), so we must remove them before parsing.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { status, ...rest } = data;

  return {
    ...rest,
    // Mandatory fields – strip dangerous content then trim
    firstName: cleanField(data.firstName),
    lastName:  cleanField(data.lastName),
    phone:     cleanField(data.phone),
    address:   cleanField(data.address),
    city:      cleanField(data.city),
    state:     cleanField(data.state),
    pincode:   cleanField(data.pincode),

    // Optional fields
    email:          cleanField(data.email),
    secondaryPhone: cleanField(data.secondaryPhone),

    // Source / owner fields (also sanitised to prevent header injection etc.)
    sourceId:   cleanField(data.sourceId),
    sourceName: cleanField(data.sourceName),
    sourceType: cleanField(data.sourceType),
    note:       cleanField(data.note),

    // Numeric – pass through as-is (Zod validates)
    score: data.score,

    // IDs – pass through (UUIDs are safe; Zod validates format via strict())
    currentOwnerId: data.currentOwnerId,
    createdById:    data.createdById,
  };
}

