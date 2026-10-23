import { TAdvertisement } from './advertisement.interface';
import { Advertisement } from './advertisement.model';
import AppError from '../../errors/AppError';
import httpStatus from 'http-status';
import QueryBuilder from '../../builder/QueryBuilder';
import { advertisementSearchableField } from './advertisement.constant';

const createAdvertisementIntoDB = async (payload: TAdvertisement) => {
  const result = await Advertisement.create(payload);
  return result;
};

const updateAdvertisementIntoDB = async (
  id: string,
  payload: Partial<TAdvertisement>,
) => {
  const isExist = await Advertisement.findById(id);

  if (!isExist) {
    return new AppError(httpStatus.BAD_REQUEST, 'Advertisement not found');
  }

  isExist.set({ ...payload });
  const result = await isExist.save();
  return result;
};

const deleteAdvertisementFromDB = async (id: string) => {
  const isExist = await Advertisement.findById(id);
  if (!isExist) {
    return new AppError(httpStatus.BAD_REQUEST, 'Advertisement not found');
  }
  const result = await Advertisement.findByIdAndDelete(id);
  return result;
};

const allAdvertisementFromDB = async (query: Record<string, unknown>) => {
  const advertisementQuery = new QueryBuilder(
    Advertisement.find().populate({ path: 'image', select: 'photo' }),
    query,
  )
    .search(advertisementSearchableField)
    .paginate();

  const meta = await advertisementQuery.countTotal();
  const result = await advertisementQuery.modelQuery;
  return {
    meta,
    result,
  };
};

const singleAdvertisementFromDB = async (slug: string) => {
  const result = await Advertisement.findOne({ slug }).populate({
    path: 'image',
    select: 'photo',
  });
  if (!result) {
    throw new AppError(httpStatus.NOT_FOUND, 'Advertisement not found');
  }

  return result;
};

export const advertisementService = {
  createAdvertisementIntoDB,
  updateAdvertisementIntoDB,
  deleteAdvertisementFromDB,
  allAdvertisementFromDB,
  singleAdvertisementFromDB,
};
