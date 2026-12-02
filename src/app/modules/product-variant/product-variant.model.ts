/* eslint-disable @typescript-eslint/no-explicit-any */
import { model, Schema } from 'mongoose';
import { TProductVariant } from './product-variant.interface';
import { generateSlug } from '../utils/slugGenerator';

const productVariantSchema = new Schema<TProductVariant>(
  {
    slug: {
      type: String,
      unique: true,
    },
    name: {
      type: String,
      unique: true,
      lowercase: true,
      required: true,
    },
    attributes: [
      {
        _id: false,
        value: {
          type: String,
          required: true,
        },
      },
    ],
  },
  {
    timestamps: true,
  },
);

//create variant slug:
productVariantSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    const slugText = `${'ddrfwe343232' + this.name + 'dsfdsr42324fdf'}`;
    this.slug = generateSlug(slugText);
  }
  next();
});

productVariantSchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate() as any;
  if (update.name) {
    const slugText = `${'ddrfwe343232' + update.name + 'dsfdsr42324fdf'}`;
    update.slug = generateSlug(slugText);
    this.setUpdate(update);
  }
  next();
});

productVariantSchema.pre('save', function (next) {
  this.attributes = this.attributes.map((attr) => ({
    value: attr.value.toLowerCase(),
  }));
  next();
});

export const ProductVariant = model<TProductVariant>(
  'ProductVariant',
  productVariantSchema,
);
