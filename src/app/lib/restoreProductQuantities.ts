/* eslint-disable @typescript-eslint/no-explicit-any */
import { Product } from '../modules/product/product.model';

export const restoreProductQuantities = async (
  orderItems: any[],
  session: any,
) => {
  const bulkOps = [];

  for (const item of orderItems) {
    const product = item.productId;
    const quantity = item.quantity;
    const { size, color } = item;

    // Restore main product quantity
    bulkOps.push({
      updateOne: {
        filter: { _id: product._id },
        update: { $inc: { totalQuantity: quantity } },
      },
    });

    // Restore variant attribute quantity for size
    if (size && product.variants && product.variants.length > 0) {
      bulkOps.push({
        updateOne: {
          filter: { _id: product._id },
          update: {
            $inc: { 'variants.$[v].attributes.$[a].quantity': quantity },
          },
          arrayFilters: [{ 'v.attributes.value': size }, { 'a.value': size }],
        },
      });
    }

    // Restore variant attribute quantity for color (if different from size)
    if (
      color &&
      color !== size &&
      product.variants &&
      product.variants.length > 0
    ) {
      bulkOps.push({
        updateOne: {
          filter: { _id: product._id },
          update: {
            $inc: { 'variants.$[v].attributes.$[a].quantity': quantity },
          },
          arrayFilters: [{ 'v.attributes.value': color }, { 'a.value': color }],
        },
      });
    }
  }

  if (bulkOps.length > 0) {
    await Product.bulkWrite(bulkOps, { session });
  }
};
