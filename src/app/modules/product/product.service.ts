/* eslint-disable @typescript-eslint/no-explicit-any */
import status from 'http-status';
import AppError from '../../errors/AppError';
import { TProduct } from './product.interface';
import { Product } from './product.model';
import {
  Category,
  MainCategory,
  SubCategory,
} from '../category/category.model';
import QueryBuilder from '../../builder/QueryBuilder';
import { productSearchableField } from './product.constant';

const createProductIntoDB = async (payload: TProduct, creatorId: string) => {
  const { productCode, categories, variants } = payload;

  const [existingProduct, mainCategory, category, subCategory] =
    await Promise.all([
      Product.findOne({ productCode }),
      MainCategory.findById(categories.mainCategory),
      Category.findById(categories.category),
      SubCategory.findById(categories.subCategory),
    ]);

  if (existingProduct) {
    throw new AppError(status.CONFLICT, 'Product code already exists');
  }

  if (!mainCategory || !category || !subCategory) {
    const missingCategories = [
      !mainCategory && 'Main category',
      !category && 'Category',
      !subCategory && 'Sub-category',
    ].filter(Boolean);
    throw new AppError(
      status.NOT_FOUND,
      `${missingCategories.join(', ')} not found`,
    );
  }

  const normalizedVariants = variants.map((variant) => ({
    ...variant,
    attributes: variant.attributes.map((attr) => {
      const quantity = Number(attr.quantity);
      if (isNaN(quantity) || quantity < 0) {
        throw new AppError(
          status.BAD_REQUEST,
          `Invalid quantity "${attr.quantity}" in variant "${variant.name}"`,
        );
      }
      return { ...attr, quantity };
    }),
  }));

  const totalQuantity = normalizedVariants.reduce((sum, variant) => {
    return (
      sum + variant.attributes.reduce((acc, attr) => acc + attr.quantity, 0)
    );
  }, 0);

  const productData = {
    ...payload,
    variants: normalizedVariants,
    totalQuantity,
    creatorId,
  };

  const result = await Product.create(productData);
  return result;
};

const updateProductIntoDB = async (id: string, payload: Partial<TProduct>) => {
  const existingProduct = await Product.findById(id);
  if (!existingProduct) {
    throw new AppError(status.NOT_FOUND, 'Product not found');
  }

  // Validate categories if provided
  if (payload.categories) {
    const [mainCategory, category, subCategory] = await Promise.all([
      MainCategory.findById(payload.categories.mainCategory),
      Category.findById(payload.categories.category),
      SubCategory.findById(payload.categories.subCategory),
    ]);

    if (!mainCategory || !category || !subCategory) {
      const missingCategories = [
        !mainCategory && 'Main category',
        !category && 'Category',
        !subCategory && 'Sub-category',
      ].filter(Boolean);
      throw new AppError(
        status.NOT_FOUND,
        `${missingCategories.join(', ')} not found`,
      );
    }
  }

  // Normalize variants if provided
  let totalQuantity = existingProduct.totalQuantity;
  if (payload.variants) {
    const normalizedVariants = payload.variants.map((variant) => ({
      ...variant,
      attributes: variant.attributes.map((attr) => {
        const quantity = Number(attr.quantity);
        if (isNaN(quantity) || quantity < 0) {
          throw new AppError(
            status.BAD_REQUEST,
            `Invalid quantity "${attr.quantity}" in variant "${variant.name}"`,
          );
        }
        return { ...attr, quantity };
      }),
    }));

    totalQuantity = normalizedVariants.reduce((sum, variant) => {
      return (
        sum + variant.attributes.reduce((acc, attr) => acc + attr.quantity, 0)
      );
    }, 0);

    payload.variants = normalizedVariants;
  }

  // Update product fields
  existingProduct.set({
    ...payload,
    totalQuantity,
  });

  const updatedProduct = await existingProduct.save();
  return updatedProduct;
};

const getAllProductsFromDB = async (query: Record<string, unknown>) => {
  const baseQuery = Product.find().populate([
    { path: 'categories.mainCategory', select: 'name' },
    { path: 'categories.category', select: 'name' },
    { path: 'categories.subCategory', select: 'name' },
    { path: 'productImage', select: 'photo' },
  ]);

  const productQuery = new QueryBuilder(baseQuery, query)
    .search(productSearchableField)
    .fields()
    .filter()
    .paginate()
    .sort();

  const [result, meta] = await Promise.all([
    productQuery.modelQuery,
    productQuery.countTotal(),
  ]);

  return { meta, result };
};

const getAllProductByKeyWordFromDB = async (
  fields: Record<string, any>,
  query: Record<string, any>,
) => {
  const productQuery = new QueryBuilder(
    Product.find(fields).populate([
      { path: 'categories.mainCategory', select: 'name' },
      { path: 'categories.category', select: 'name' },
      { path: 'categories.subCategory', select: 'name' },
      { path: 'productImage', select: 'photo' },
    ]),
    query,
  )
    .search(productSearchableField)
    .filter()
    .sort()
    .fields()
    .paginate();

  const meta = await productQuery.countTotal();
  const result = await productQuery.modelQuery;

  return {
    meta,
    result,
  };
};

const getSingleProductFromDB = async (slug: string) => {
  const product = await Product.findOne({ slug }).populate([
    { path: 'reviews.userId', select: 'name profileImage' },
    { path: 'categories.mainCategory', select: 'name' },
    { path: 'categories.category', select: 'name' },
    { path: 'categories.subCategory', select: 'name' },
    { path: 'productImage', select: 'photo' },
    { path: 'optionalImages', select: 'photo' },
  ]);

  if (!product) {
    throw new AppError(status.NOT_FOUND, 'Product not found');
  }

  return product;
};

const deleteProductFromDB = async (id: string) => {
  const isExist = await Product.findById(id);

  if (!isExist) {
    throw new AppError(status.NOT_FOUND, 'Product not found');
  }

  Object.assign(isExist, { isDeleted: true });
  await isExist.save();
  return null;
};

const getProductDashboardStats = async () => {
  const stats = await Product.aggregate([
    {
      $facet: {
        // total products
        totalProducts: [{ $count: 'count' }],

        // products by status
        productsByStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],

        // products by activity
        productsByActivity: [
          { $group: { _id: '$activity', count: { $sum: 1 } } },
        ],

        // products by placement
        productsByPlacement: [
          { $group: { _id: '$productPlace', count: { $sum: 1 } } },
        ],

        // average ratings
        averageRatings: [
          {
            $group: {
              _id: null,
              avgRating: { $avg: '$totalRating' },
              totalReviews: { $sum: { $size: { $ifNull: ['$reviews', []] } } },
            },
          },
        ],

        // top rated products
        topRatedProducts: [
          { $sort: { totalRating: -1 } },
          { $limit: 5 },
          { $project: { title: 1, totalRating: 1, price: 1, productImage: 1 } },
        ],

        // stock distribution (in-stock quantities vs. out-of-stock)
        stockDistribution: [
          {
            $group: {
              _id: '$status',
              totalQuantity: { $sum: { $toInt: '$totalQuantity' } },
            },
          },
        ],
      },
    },
  ]);

  return stats[0];
};

export const productService = {
  createProductIntoDB,
  updateProductIntoDB,
  getAllProductsFromDB,
  getAllProductByKeyWordFromDB,
  getSingleProductFromDB,
  getProductDashboardStats,
  deleteProductFromDB,
};
