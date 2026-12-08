/* eslint-disable @typescript-eslint/no-explicit-any */
import { model, Schema } from 'mongoose';
import { TProduct, TProductVariant, TCategories } from './product.interface';
import {
  productStatus,
  productActivity,
  productPlace,
} from './product.constant';
import { generateSlug } from '../utils/slugGenerator';

const categoriesSchema = new Schema<TCategories>(
  {
    mainCategory: {
      type: Schema.Types.ObjectId,
      ref: 'MainCategory',
      required: true,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    subCategory: {
      type: Schema.Types.ObjectId,
      ref: 'SubCategory',
    },
  },
  { _id: false },
);

const variantSchema = new Schema<TProductVariant>(
  {
    name: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    attributes: [
      {
        value: {
          type: String,
          required: true,
          lowercase: true,
          trim: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: 0,
        },
      },
    ],
  },
  { _id: false },
);

const reviewSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    rating: { type: Number },
    comment: { type: String },
  },
  {
    timestamps: true,
  },
);

const productSchema = new Schema<TProduct>(
  {
    creatorId: { type: Schema.Types.ObjectId, ref: 'User' },
    productCode: { type: String, unique: true, required: true },
    title: { type: String, required: true },
    subTitle: { type: String },
    slug: { type: String },
    totalQuantity: { type: Number, required: true },
    price: { type: Number, required: true },
    discount: { type: Number, required: true },
    reviews: { type: [reviewSchema], default: [] },
    totalRating: { type: Number, default: 0 },
    categories: categoriesSchema,
    variants: [variantSchema],
    description: { type: String, required: true },
    status: {
      type: String,
      enum: productStatus,
      default: 'in-stock',
    },
    activity: {
      type: String,
      enum: productActivity,
      default: 'in-stock',
    },
    productPlace: {
      type: String,
      enum: productPlace,
      default: 'not-now',
      required: true,
    },
    productImage: {
      type: Schema.Types.ObjectId,
      ref: 'Photo',
      required: true,
    },
    optionalImages: {
      type: [Schema.Types.ObjectId],
      ref: 'Photo',
    },
    isDeleted: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  },
);

productSchema.pre('save', function (next) {
  if (this.isModified('title') || this.isModified('subTitle')) {
    const slugText = `${this.title + this.subTitle}`;
    this.slug = generateSlug(slugText);
  }
  next();
});

productSchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate() as Record<string, any>;
  if (update.title || update.subTitle) {
    const title = update.title || '';
    const subTitle = update.subTitle || '';
    const slugText = title + subTitle;
    update.slug = generateSlug(slugText);
    this.setUpdate(update);
  }
  next();
});

export const Product = model<TProduct>('Product', productSchema);
