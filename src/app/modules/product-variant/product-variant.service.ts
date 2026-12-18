/* eslint-disable @typescript-eslint/no-explicit-any */
import status from 'http-status';
import AppError from '../../errors/AppError';
import { TProductVariant } from './product-variant.interface';
import { ProductVariant } from './product-variant.model';
import QueryBuilder from '../../builder/QueryBuilder';
import { productVariantSearchableField } from './product-variant-constant';

const createProductVariantIntoDB = async (payload: TProductVariant) => {
  const result = await ProductVariant.create(payload);
  return result;
};

const getAllProductVariantFromDB = async (query: Record<string, any>) => {
  const variantQuery = new QueryBuilder(ProductVariant.find(), query)
    .search(productVariantSearchableField)
    .sort()
    .paginate();
  const meta = await variantQuery.countTotal();
  const result = await variantQuery.modelQuery;
  return {
    meta,
    result,
  };
};

const getSingleProductVariantFromDB = async (slug: string) => {
  const result = await ProductVariant.findOne({ slug });
  return result;
};

const updateProductVariantIntoDB = async (
  id: string,
  payload: Partial<TProductVariant>,
) => {
  const existingVariant = await ProductVariant.findById(id);
  if (!existingVariant) {
    throw new AppError(
      status.BAD_REQUEST,
      `Product Variant with ID ${id} not found`,
    );
  }

  const updateData: any = {};

  if (payload?.name) {
    updateData.name = payload.name.toLowerCase();
  }

  if (payload?.attributes && payload.attributes.length > 0) {
    updateData.$addToSet = {
      attributes: {
        $each: payload.attributes.map((attr) => ({
          value: attr.value.toLowerCase(),
        })),
      },
    };
  }

  const result = await ProductVariant.findOneAndUpdate(
    { _id: id },
    updateData,
    {
      new: true,
    },
  );

  if (!result) {
    throw new AppError(status.BAD_REQUEST, 'Variant update failed');
  }

  return result;
};

const deleteProductVariantFromDB = async (id: string) => {
  const result = await ProductVariant.findByIdAndDelete(id);
  return result;
};

export const ProductVariantService = {
  createProductVariantIntoDB,
  getAllProductVariantFromDB,
  getSingleProductVariantFromDB,
  updateProductVariantIntoDB,
  deleteProductVariantFromDB,
};
