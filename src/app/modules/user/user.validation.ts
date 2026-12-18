import { z } from 'zod';

const nameSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  middleName: z.string().optional(),
  lastName: z.string().min(1, 'Last name is required'),
});

const addressSchema = z.object({
  presentAddress: z.string().min(1, 'Present address is required'),
  permanentAddress: z.string().min(1, 'Permanent address is required'),
});

const genderEnum = z.enum(['male', 'female', 'other']);

export const createUserValidationSchema = z.object({
  body: z.object({
    name: nameSchema,
    email: z.string().email('Invalid email address'),
    phone: z.string().min(1, 'Phone number is required'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
  }),
});

export const updateUserValidationSchema = z.object({
  body: z.object({
    name: nameSchema.partial().optional(),
    email: z.string().email('Invalid email address').optional(),
    phone: z.string().optional(),
    address: addressSchema.partial(),
    gender: genderEnum,
    password: z
      .string()
      .min(6, 'Password must be at least 6 characters')
      .optional(),
  }),
});
