/* eslint-disable @typescript-eslint/no-explicit-any */
import { model, Schema } from 'mongoose';
import { TOrder } from './order.interface';
import { orderStatus } from './order.constant';
import { generateSlug } from '../utils/slugGenerator';

const reviewSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    rating: { type: Number, min: 1, max: 5 },
    comment: { type: String },
    productId: { type: Schema.Types.ObjectId, ref: 'Product' },
  },
  { _id: false },
);

const orderItemSchema = new Schema(
  {
    productId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'Product',
    },
    size: { type: String, required: true },
    color: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const orderSchema = new Schema<TOrder>(
  {
    slug: { type: String },
    orderItems: { type: [orderItemSchema], required: true },
    customerId: { type: Schema.Types.ObjectId, required: true, ref: 'User' },
    reviews: { type: [reviewSchema], default: [] },
    deliveryAddress: {
      presentAddress: { type: String },
      permanentAddress: { type: String },
    },
    totalPrice: { type: Number, required: true, min: 0 },
    orderStatus: {
      type: String,
      enum: orderStatus,
      default: 'PENDING',
    },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

orderSchema.pre('save', function (next) {
  if (!this.slug) {
    const base = `order-${this.customerId}-${Date.now()}`;
    this.slug = generateSlug(base);
  }
  next();
});

orderSchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate() as Record<string, any>;
  if (update && !update.slug) {
    const base = `order-${update.customerId || Date.now()}`;
    update.slug = generateSlug(base);
    this.setUpdate(update);
  }
  next();
});

export const Order = model<TOrder>('Order', orderSchema);
