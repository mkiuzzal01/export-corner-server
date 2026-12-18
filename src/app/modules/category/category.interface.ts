import { Types } from 'mongoose';

export interface TSubCategory {
  slug?: string;
  name: string;
}

export interface TCategory {
  slug?: string;
  name: string;
}

export interface TMainCategory {
  slug?: string;
  name: string;
  image?: Types.ObjectId;
  category: Types.ObjectId[];
  subCategory?: Types.ObjectId[];
  isActive?: boolean;
}
