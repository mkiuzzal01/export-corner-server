import { Types } from 'mongoose';

export type TAdvertisement = {
  slug?: string;
  title: string;
  subTitle: string;
  image: Types.ObjectId;
  isActive: boolean;
};
