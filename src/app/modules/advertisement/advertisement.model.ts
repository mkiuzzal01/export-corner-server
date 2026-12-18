/* eslint-disable @typescript-eslint/no-explicit-any */
import { Schema, model } from 'mongoose';
import { TAdvertisement } from './advertisement.interface';
import { generateSlug } from '../utils/slugGenerator';

const advertisementSchema = new Schema<TAdvertisement>(
  {
    slug: {
      type: String,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    subTitle: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: Schema.Types.ObjectId,
      ref: 'Photo',
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

advertisementSchema.pre('save', function (next) {
  if (this.isModified('title') || this.isModified('subTitle')) {
    const slugText = `${this.title} ${this.subTitle}`;
    this.slug = generateSlug(slugText);
  }
  next();
});

advertisementSchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate() as Record<string, any>;
  const slugText = update.title + update.subTitle;
  this.setUpdate(slugText);
  next();
});

export const Advertisement = model<TAdvertisement>(
  'Advertisement',
  advertisementSchema,
);
