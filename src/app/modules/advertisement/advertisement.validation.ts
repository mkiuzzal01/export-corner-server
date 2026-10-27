import { z } from 'zod';

const createAdvertisementZodSchema = z.object({
  body: z.object({
    image: z.string({ message: 'Image is required' }),
    title: z.string({ message: 'Title is required' }),
    subTitle: z.string({ message: 'Sub-title is required' }),
    isActive: z.boolean().default(true),
  }),
});

const updateAdvertisementZodSchema = z.object({
  body: z.object({
    title: z.string().optional(),
    subTitle: z.string().optional(),
    image: z.string().optional(),
    isActive: z.boolean().optional(),
  }),
});

export const advertisementValidation = {
  createAdvertisementZodSchema,
  updateAdvertisementZodSchema,
};
