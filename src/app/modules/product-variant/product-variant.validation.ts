import { z } from 'zod';

const attributeObject = z.object({
  value: z.string().transform((str) => str.toLowerCase()),
});

const createVariantValidationSchema = z.object({
  body: z.object({
    name: z.string().transform((str) => str.toLowerCase()),
    attributes: z
      .array(attributeObject)
      .min(1, 'At least one attribute is required'),
  }),
});

const updateVariantValidationSchema = z.object({
  body: z.object({
    name: z
      .string()
      .transform((str) => str.toLowerCase())
      .optional(),
    attributes: z
      .array(attributeObject)
      .min(1, 'At least one attribute is required')
      .optional(),
  }),
});

export const VariantValidation = {
  createVariantValidationSchema,
  updateVariantValidationSchema,
};
