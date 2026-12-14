import { z } from 'zod';
import {
  productStatus,
  productActivity,
  productPlace,
} from './product.constant';

// Review schema
const reviewSchema = z.object({
  user: z.string().optional(),
  rating: z.union([z.number(), z.string()]).optional(),
  comment: z.string().optional(),
});

// Attribute schema
const productAttributeSchema = z.object({
  value: z.string().min(1, 'Attribute value is required'),
  quantity: z
    .union([z.number().min(0, 'Quantity must be at least 0'), z.string()])
    .optional(),
});

// Variant schema
const productVariantSchema = z.object({
  name: z.string().min(1, 'Variant name is required'),
  attributes: z
    .array(productAttributeSchema)
    .min(1, 'At least one attribute is required'),
});

// Categories schema
const categoriesSchema = z.object({
  mainCategory: z.string().min(1, 'Main category is required'),
  category: z.string().min(1, 'Category is required'),
  subCategory: z.string().min(1, 'Subcategory is required').optional(),
});

// Base product schema
const baseProductSchema = z.object({
  creatorId: z.string().optional(),
  productCode: z.string().min(1, 'Product code is required'),
  slug: z.string().optional(),
  title: z.string().min(1, 'Title is required'),
  subTitle: z.string().optional(),

  variants: z
    .array(productVariantSchema)
    .min(1, 'At least one variant is required'),
  price: z.union([z.number().min(0, 'Price must be >= 0'), z.string()]),
  discount: z.union([z.number().min(0, 'Discount must be >= 0'), z.string()]),
  reviews: z.array(reviewSchema).optional(),
  totalRating: z.number().optional(),
  categories: categoriesSchema,
  description: z.string().min(1, 'Description is required'),
  status: z.enum(productStatus).default('in-stock'),
  activity: z.enum(productActivity).default('in-stock'),
  productPlace: z.enum(productPlace).default('not-now'),
  productImage: z.string().min(1, 'Product image is required'),
  optionalImages: z.array(z.string()).optional(),
  isDeleted: z.boolean().default(false),
});

export const createProductValidationSchema = z.object({
  body: baseProductSchema,
});

export const updateProductValidationSchema = z.object({
  body: baseProductSchema.partial(),
});

export const productValidation = {
  createProductValidationSchema,
  updateProductValidationSchema,
};
