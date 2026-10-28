import { Schema, model } from 'mongoose';
import { TBannerContent } from './content.interface';
import { generateSlug } from '../utils/slugGenerator';

const bannerContentSchema = new Schema<TBannerContent>(
  {
    slug: {
      type: String,
      unique: true,
      trim: true,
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
    description: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: Schema.Types.ObjectId,
      ref: 'Photo',
      required: true,
    },
    buttonText: {
      type: String,
      required: true,
      trim: true,
    },
    link: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

// Slug generation before save
bannerContentSchema.pre('save', function (next) {
  if ((!this.slug && this.isModified('title')) || this.isModified('subtitle')) {
    const slugText = `${this.title}-${this.subTitle}`;
    this.slug = generateSlug(slugText);
  }
  next();
});

// Slug generation before findOneAndUpdate
bannerContentSchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate() as Partial<TBannerContent>;
  if (update?.title || update?.subTitle) {
    const slugText = `${update.title ?? ''}-${update.subTitle ?? ''}`;
    const slug = generateSlug(slugText);
    this.set({ slug });
  }
  next();
});

const BannerContent = model<TBannerContent>(
  'BannerContent',
  bannerContentSchema,
);

export default BannerContent;
