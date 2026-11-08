/* eslint-disable @typescript-eslint/no-explicit-any */
import { Schema, model } from 'mongoose';
import { TSubCategory, TCategory, TMainCategory } from './category.interface';
import { generateSlug } from '../utils/slugGenerator';

// ---------------- SubCategory Schema ----------------
const SubCategorySchema = new Schema<TSubCategory>(
  {
    slug: { type: String, trim: true, lowercase: true },
    name: { type: String, required: true, trim: true },
  },
  { timestamps: true },
);

SubCategorySchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.name = this.name.toLowerCase();
    this.slug = generateSlug(this.name);
  }
  next();
});

SubCategorySchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate() as Record<string, any>;
  if (update?.name) {
    update.name = update.name.toLowerCase();
    update.slug = generateSlug(update.name);
    this.setUpdate(update);
  }
  next();
});

// ---------------- Category Schema ----------------
const CategorySchema = new Schema<TCategory>(
  {
    slug: { type: String, trim: true, lowercase: true },
    name: { type: String, required: true, trim: true },
  },
  { timestamps: true },
);

CategorySchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.name = this.name.toLowerCase();
    this.slug = generateSlug(this.name);
  }
  next();
});

CategorySchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate() as Record<string, any>;
  if (update?.name) {
    update.name = update.name.toLowerCase();
    update.slug = generateSlug(update.name);
    this.setUpdate(update);
  }
  next();
});

// ---------------- MainCategory Schema ----------------
const MainCategorySchema = new Schema<TMainCategory>(
  {
    name: { type: String, required: true, trim: true, lowercase: true },
    image: { type: Schema.Types.ObjectId, ref: 'Photo' },
    slug: { type: String, trim: true, unique: true, lowercase: true },
    category: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Category',
        required: true,
      },
    ],
    subCategory: [
      {
        type: Schema.Types.ObjectId,
        ref: 'SubCategory',
      },
    ],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

MainCategorySchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.name = this.name.toLowerCase();
    this.slug = generateSlug(this.name);
  }
  next();
});

MainCategorySchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate() as Record<string, any>;
  if (update?.name) {
    update.name = update.name.toLowerCase();
    update.slug = generateSlug(update.name);
    this.setUpdate(update);
  }
  next();
});

// ---------------- Export Models ----------------
export const SubCategory = model<TSubCategory>(
  'SubCategory',
  SubCategorySchema,
);
export const Category = model<TCategory>('Category', CategorySchema);
export const MainCategory = model<TMainCategory>(
  'MainCategory',
  MainCategorySchema,
);
