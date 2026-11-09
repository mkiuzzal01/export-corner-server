import status from 'http-status';
import AppError from '../../errors/AppError';
import { Category, MainCategory, SubCategory } from './category.model';
import { TCategory, TMainCategory, TSubCategory } from './category.interface';
import { startSession, Types } from 'mongoose';
import QueryBuilder from '../../builder/QueryBuilder';
import {
  categorySearchableField,
  mainCategorySearchableField,
  subCategorySearchableField,
} from './category.constant';

// ================= Main Category =================

const getAllMainCategoryFromDB = async (query: Record<string, unknown>) => {
  const mainCategoryQuery = new QueryBuilder(
    MainCategory.find().populate([
      { path: 'subCategory', select: 'name slug' },
      { path: 'category', select: 'name slug' },
      { path: 'image', select: 'photo' },
    ]),
    query,
  )
    .search(mainCategorySearchableField)
    .filter()
    .paginate();

  const [result, meta] = await Promise.all([
    mainCategoryQuery.modelQuery,
    mainCategoryQuery.countTotal(),
  ]);

  return { meta, result };
};

const singleMainCategoryFromDB = async (slug: string) => {
  const result = await MainCategory.findOne({ slug }).populate([
    { path: 'subCategory', select: 'name slug' },
    { path: 'category', select: 'name slug' },
    { path: 'image', select: 'photo' },
  ]);

  if (!result) throw new AppError(status.NOT_FOUND, 'Main category not found');
  return result;
};

const createMainCategoryIntoDB = async (payload: TMainCategory) => {
  const normalizedName = payload.name.toLowerCase();
  const isExist = await MainCategory.findOne({ name: normalizedName });
  if (isExist) {
    throw new AppError(status.CONFLICT, 'Main category already exists');
  }

  const categoryIds = payload.category || [];
  const subCategoryIds = payload.subCategory || [];

  // Check all categories and subcategories in parallel
  await Promise.all([
    Promise.all(
      categoryIds.map(async (catId) => {
        const found = await Category.findById(catId);
        if (!found) {
          throw new AppError(
            status.NOT_FOUND,
            `Category not found for ID: ${catId}`,
          );
        }
      }),
    ),
    Promise.all(
      subCategoryIds.map(async (subId) => {
        const found = await SubCategory.findById(subId);
        if (!found) {
          throw new AppError(
            status.NOT_FOUND,
            `Sub-category not found for ID: ${subId}`,
          );
        }
      }),
    ),
  ]);

  return await MainCategory.create(payload);
};

const updateMainCategoryIntoDB = async (
  slug: string,
  payload: Partial<TMainCategory>,
) => {
  const isExist = await MainCategory.findOne({ slug });
  if (!isExist) throw new AppError(status.NOT_FOUND, 'Main category not found');

  // Check categories if provided
  if (payload.category?.length) {
    await Promise.all(
      payload.category.map(async (catId) => {
        const found = await Category.findById(catId);
        if (!found) {
          throw new AppError(
            status.NOT_FOUND,
            `Category not found for ID: ${catId}`,
          );
        }
      }),
    );
  }

  // Check subcategories if provided
  if (payload.subCategory?.length) {
    await Promise.all(
      payload.subCategory.map(async (subId) => {
        const found = await SubCategory.findById(subId);
        if (!found) {
          throw new AppError(
            status.NOT_FOUND,
            `Sub-category not found for ID: ${subId}`,
          );
        }
      }),
    );
  }

  const result = await MainCategory.findOneAndUpdate({ slug }, payload, {
    new: true,
    runValidators: true,
  });

  return result;
};

const deleteMainCategoryFromDB = async (id: string) => {
  const objectId = new Types.ObjectId(id);
  const exists = await MainCategory.findById(objectId);
  if (!exists) {
    throw new AppError(status.NOT_FOUND, 'Main category not found');
  }

  await MainCategory.deleteOne({ _id: objectId });
  return null;
};

// ================= Category =================

const getAllCategoryFromDB = async (query: Record<string, unknown>) => {
  const categoryQuery = new QueryBuilder(Category.find(), query)
    .search(categorySearchableField)
    .paginate();

  const [result, meta] = await Promise.all([
    categoryQuery.modelQuery.lean(),
    categoryQuery.countTotal(),
  ]);

  return { result, meta };
};

const getSingleCategoryFromDB = async (slug: string) => {
  const result = await Category.findOne({ slug }).lean();
  if (!result) throw new AppError(status.NOT_FOUND, 'Category not found');
  return result;
};

const createCategoryIntoDB = async (payload: TCategory) => {
  const session = await startSession();
  try {
    session.startTransaction();

    const normalizedName = payload.name.toLowerCase();
    const isExist = await Category.findOne({ name: normalizedName }).session(
      session,
    );

    if (isExist) throw new AppError(status.CONFLICT, 'Category already exists');

    const newCategory = await Category.create([payload], { session });

    if (!newCategory?.length) {
      throw new AppError(
        status.INTERNAL_SERVER_ERROR,
        'Failed to create category',
      );
    }

    await session.commitTransaction();
    session.endSession();

    return newCategory[0];
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw error;
  }
};

const updateCategoryIntoBD = async (
  slug: string,
  payload: Partial<TCategory>,
) => {
  const isExist = await Category.findOne({ slug });
  if (!isExist) throw new AppError(status.NOT_FOUND, 'Category not found');

  return await Category.findOneAndUpdate({ slug }, payload, {
    new: true,
    runValidators: true,
  });
};

const deleteCategoryFromDB = async (id: string) => {
  const session = await startSession();
  try {
    session.startTransaction();

    const isExist = await Category.findById(id).session(session);
    if (!isExist) throw new AppError(status.NOT_FOUND, 'Category not found');

    // Execute both operations in parallel within the transaction
    await Promise.all([
      MainCategory.updateMany(
        { category: id },
        { $pull: { category: id } },
        { session },
      ),
      Category.deleteOne({ _id: id }, { session }),
    ]);

    await session.commitTransaction();
    session.endSession();

    return null;
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw error;
  }
};

// ================= Sub Category =================

const getAllSubCategoryFromDB = async (query: Record<string, unknown>) => {
  const subCategoryQuery = new QueryBuilder(SubCategory.find(), query)
    .search(subCategorySearchableField)
    .filter()
    .paginate();

  const [result, meta] = await Promise.all([
    subCategoryQuery.modelQuery.lean(),
    subCategoryQuery.countTotal(),
  ]);

  return { meta, result };
};

const getSingleSubCategoryFromDB = async (slug: string) => {
  const result = await SubCategory.findOne({ slug }).lean();
  if (!result) throw new AppError(status.NOT_FOUND, 'Sub-category not found');
  return result;
};

const createSubCategoryIntoDB = async (payload: TSubCategory) => {
  const normalizedName = payload.name.toLowerCase();
  const isExist = await SubCategory.findOne({ name: normalizedName });
  if (isExist) {
    throw new AppError(status.CONFLICT, 'Sub-category already exists');
  }

  return await SubCategory.create(payload);
};

const updateSubCategoryIntoDB = async (
  slug: string,
  payload: Partial<TSubCategory>,
) => {
  const isExist = await SubCategory.findOne({ slug });
  if (!isExist) throw new AppError(status.NOT_FOUND, 'Sub-category not found');

  return await SubCategory.findOneAndUpdate({ slug }, payload, {
    new: true,
    runValidators: true,
  });
};

const deleteSubCategoryFromDB = async (id: string) => {
  const isExist = await SubCategory.findById(id);
  if (!isExist) throw new AppError(status.NOT_FOUND, 'Sub-category not found');

  await SubCategory.findByIdAndDelete(id);
  return null;
};

// ================= Exports =================

export const categoryService = {
  createMainCategoryIntoDB,
  getAllMainCategoryFromDB,
  singleMainCategoryFromDB,
  updateMainCategoryIntoDB,
  deleteMainCategoryFromDB,

  createCategoryIntoDB,
  getAllCategoryFromDB,
  getSingleCategoryFromDB,
  updateCategoryIntoBD,
  deleteCategoryFromDB,

  createSubCategoryIntoDB,
  getAllSubCategoryFromDB,
  getSingleSubCategoryFromDB,
  updateSubCategoryIntoDB,
  deleteSubCategoryFromDB,
};
