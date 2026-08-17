import { Types } from 'mongoose';
import { TOrderStatus } from '../../interface/TOrderStatus';
import { TLocation } from '../user/user.interface';

export type TReview = {
  productId: Types.ObjectId;
  userId: Types.ObjectId;
  rating?: number | string;
  comment?: string;
};

export type TOrderItem = {
  productId: Types.ObjectId;
  size: string;
  color: string;
  quantity: number;
};

export type TOrder = {
  slug?: string;
  orderItems: TOrderItem[];
  customerId: Types.ObjectId;
  reviews: TReview[];
  deliveryAddress: TLocation;
  totalPrice: number;
  orderStatus: TOrderStatus;
  isDeleted: boolean;
};
