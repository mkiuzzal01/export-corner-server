import { Types } from 'mongoose';

export type TStatus = 'in-stock' | 'out-of-stock' | 'upcoming';
export type TActivity = 'in-stock' | 'market-launch';
export type TProductPlace =
  | 'not-now'
  | 'trending'
  | 'flash-sale'
  | 'new-arrival';

export type TProductVariant = {
  name: string;
  attributes: {
    value: string;
    quantity: number;
  }[];
};

export type TCategories = {
  mainCategory: Types.ObjectId;
  category: Types.ObjectId;
  subCategory?: Types.ObjectId;
};

export type TReview = {
  userId?: Types.ObjectId;
  rating?: number | string;
  comment?: string;
};

export type TProduct = {
  creatorId?: Types.ObjectId;
  productCode: string;
  slug?: string;
  title: string;
  subTitle?: string;
  totalQuantity: number | string;
  variants: TProductVariant[];
  price: number | string;
  discount: number | string;
  reviews?: TReview[];
  totalRating: number;
  categories: TCategories;
  description: string;
  status: TStatus;
  activity: TActivity;
  productPlace: TProductPlace;
  optionalImages?: string[];
  productImage: Types.ObjectId;
  isDeleted: boolean;
};
