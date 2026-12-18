import status from 'http-status';
import AppError from '../../errors/AppError';
import { TBannerContent } from './content.interface';
import BannerContent from './content.model';
import QueryBuilder from '../../builder/QueryBuilder';
import { contentSearchAbleField } from './content.constant';

const createContentIntoDB = async (payload: TBannerContent) => {
  const result = await BannerContent.create(payload);
  return result;
};

const updateContentIntoDB = async (id: string, payload: TBannerContent) => {
  const isExist = await BannerContent.findById(id);
  if (!isExist) {
    throw new AppError(status.NOT_MODIFIED, 'Content not found');
  }
  const result = await BannerContent.findOneAndUpdate({ _id: id }, payload, {
    new: true,
  });
  return result;
};

const deleteContentFromDB = async (id: string) => {
  const result = await BannerContent.findByIdAndDelete(id);
  return result;
};

const allContentFromDB = async (query: Record<string, unknown>) => {
  const contentQuery = new QueryBuilder(
    BannerContent.find().populate({ path: 'image', select: 'photo' }),
    query,
  )
    .search(contentSearchAbleField)
    .paginate();

  const meta = await contentQuery.countTotal();
  const result = await contentQuery.modelQuery;
  return {
    meta,
    result,
  };
};

const singleContentFromDB = async (slug: string) => {
  const result = await BannerContent.findOne({ slug }).populate({
    path: 'image',
    select: 'photo',
  });
  return result;
};

export const contentService = {
  createContentIntoDB,
  updateContentIntoDB,
  deleteContentFromDB,
  allContentFromDB,
  singleContentFromDB,
};
