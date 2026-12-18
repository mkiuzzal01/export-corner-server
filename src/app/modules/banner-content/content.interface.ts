import { Types } from 'mongoose';

export type TBannerContent = {
  slug?: string;
  title: string;
  subTitle: string;
  description: string;
  image: Types.ObjectId;
  buttonText: string;
  link: string;
};
