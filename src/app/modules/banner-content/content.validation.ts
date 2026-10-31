import { z } from 'zod';

const createContentZodSchema = z.object({
  body: z.object({
    title: z.string({ message: 'Title is required' }),
    subTitle: z.string({ message: 'Subtitle is required' }),
    description: z.string({ message: 'Description is required' }),
    image: z.string({ message: 'Image is required' }),
    buttonText: z.string({ message: 'Button text is required' }),
    link: z.string({ message: 'Link is required' }),
    slug: z.string().optional(),
  }),
});

const updateContentZodSchema = z.object({
  body: z.object({
    title: z.string().optional(),
    subTitle: z.string().optional(),
    description: z.string().optional(),
    image: z.string().optional(),
    buttonText: z.string().optional(),
    link: z.string().optional(),
    slug: z.string().optional(),
  }),
});

export const contentValidation = {
  createContentZodSchema,
  updateContentZodSchema,
};
