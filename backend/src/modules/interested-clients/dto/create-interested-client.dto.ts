import { z } from 'zod';

export const CreateInterestedClientSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(50),
  lastName: z.string().min(1, 'Last name is required').max(50),
  phone: z.string().min(7, 'Phone must be at least 7 digits').max(20),
  email: z.string().email('Invalid email format').optional().or(z.literal('')),
  address: z.string().min(1, 'Address is required').max(500),
  city: z.string().min(1, 'City is required').max(100),
  state: z.string().min(1, 'State is required').max(100),
  pincode: z.string().min(4, 'Pincode must be at least 4 digits').max(10),
  status: z.literal('INTERESTED_CLIENT').default('INTERESTED_CLIENT'),
  sourceType: z.literal('WEBSITE').default('WEBSITE')
});

export type CreateInterestedClientInput = z.infer<typeof CreateInterestedClientSchema>;

export function sanitizeInterestedClientInput(data: any) {
  return {
    ...data,
    email: data.email?.trim() || undefined,
    firstName: data.firstName?.trim(),
    lastName: data.lastName?.trim(),
    phone: data.phone?.trim(),
    address: data.address?.trim(),
    city: data.city?.trim(),
    state: data.state?.trim(),
    pincode: data.pincode?.trim(),
  };
}
