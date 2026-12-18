import { z } from 'zod';
import { orderStatus } from './order.constant';

const orderItemSchema = z.object({
  productId: z.string().min(1, 'Product ID is required'),
  size: z.string().min(1, 'Size is required'),
  color: z.string().min(1, 'Color is required'),
  quantity: z.number().min(1, 'Quantity must be at least 1'),
});

const deliveryAddressSchema = z.object({
  presentAddress: z.string().min(1, 'Present address is required'),
  permanentAddress: z.string().min(1, 'Permanent address is required'),
});

export const createOrderSchema = z.object({
  body: z.object({
    orderItems: z
      .array(orderItemSchema)
      .min(1, 'At least one order item is required'),
    deliveryAddress: deliveryAddressSchema,
    totalPrice: z.number().min(0, 'Total price must be zero or more'),
    orderStatus: z.enum(orderStatus).optional().default('PENDING'),
    isDeleted: z.boolean().optional(),
  }),
});

export const updateOrderSchema = z.object({
  body: z.object({
    reviews: z.object({
      productId: z.string().min(1, 'Product ID is required'),
      userId: z.string().min(1, 'User ID is required'),
      comment: z.string().min(1, 'Comment is required'),
      rating: z
        .number()
        .min(1, 'Rating must be at least 1')
        .max(5, 'Rating must be at most 5'),
    }),
  }),
});

export const changeOrderStatusSchema = z.object({
  body: z.object({
    status: z.enum(orderStatus).optional(),
  }),
});
