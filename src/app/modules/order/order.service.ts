/* eslint-disable @typescript-eslint/no-explicit-any */
import status from 'http-status';
import { Order } from './order.model';
import { TOrder, TOrderItem, TReview } from './order.interface';
import AppError from '../../errors/AppError';
import { Product } from '../product/product.model';
import {
  allowedStatusTransitions,
  orderSearchableField,
} from './order.constant';
import QueryBuilder from '../../builder/QueryBuilder';
import { User } from '../user/user.model';
import { TOrderStatus } from '../../interface/TOrderStatus';
import { restoreProductQuantities } from '../../lib/restoreProductQuantities';

const allOrderFromDB = async (query: Record<string, unknown>) => {
  const orderQuery = new QueryBuilder(
    Order.find()
      .populate({
        path: 'customerId',
        select: 'name email phone slug',
      })
      .populate({
        path: 'orderItems.productId',
        select: 'title price slug productImage variants',
        populate: {
          path: 'productImage',
          select: 'photo',
        },
      }),
    query,
  )
    .search(orderSearchableField)
    .filter()
    .sort()
    .paginate();

  const meta = await orderQuery.countTotal();
  const result = await orderQuery.modelQuery;

  return { meta, result };
};

const allOrdersByKwyWordFromDB = async (
  fields: Record<string, any>,
  query: Record<string, any>,
) => {
  const orderQuery = new QueryBuilder(
    Order.find(fields)
      .populate({
        path: 'customerId',
        select: 'name email phone slug',
      })
      .populate({
        path: 'orderItems.productId',
        select: 'title price slug productImage variants',
        populate: {
          path: 'productImage',
          select: 'photo',
        },
      }),
    query,
  )
    .search(orderSearchableField)
    .fields()
    .filter()
    .sort()
    .paginate();

  const meta = await orderQuery.countTotal();
  const result = await orderQuery.modelQuery;

  return { meta, result };
};

const singleOrderFromDB = async (slug: string) => {
  const result = await Order.findOne({ slug })
    .populate({
      path: 'customerId',
      select: 'name email phone slug',
    })
    .populate({
      path: 'orderItems.productId',
      select: 'title price slug productImage variants',
      populate: {
        path: 'productImage',
        select: 'photo',
      },
    })
    .lean();

  if (!result) {
    throw new AppError(status.NOT_FOUND, 'Order not found');
  }

  return result;
};

const createOrderIntoDB = async (payload: TOrder, id: string) => {
  const session = await Order.startSession();
  session.startTransaction();

  try {
    const customer = await User.findById(id).session(session);
    if (!customer) {
      throw new AppError(status.NOT_FOUND, 'Customer not found');
    }

    const orderItems: TOrderItem[] = [];

    for (const item of payload.orderItems) {
      const product = await Product.findById(item.productId).session(session);
      if (!product) {
        throw new AppError(
          status.NOT_FOUND,
          `Product with ID ${item.productId} not found`,
        );
      }

      // Find matching variant by size
      const variant = product.variants.find(
        (v) => v.name.toLocaleLowerCase() === item.size.toLocaleLowerCase(),
      );

      if (!variant) {
        throw new AppError(
          status.BAD_REQUEST,
          `Size ${item.size} not available for product ${product.title}`,
        );
      }

      // Find matching attribute (color)
      const attribute = variant.attributes.find(
        (attr) =>
          attr.value.toLocaleLowerCase() === item.color.toLocaleLowerCase(),
      );

      if (!attribute) {
        throw new AppError(
          status.BAD_REQUEST,
          `Color ${item.color} not available for size ${item.size} of product ${product.title}`,
        );
      }

      // Check quantity availability
      if (attribute.quantity < item.quantity) {
        throw new AppError(
          status.BAD_REQUEST,
          `Insufficient quantity for ${item.color} ${product.title} in size ${item.size}. Available: ${attribute.quantity}`,
        );
      }

      // Update variant attribute quantity & total quantity
      attribute.quantity -= item.quantity;
      (product.totalQuantity as number) -= item.quantity;

      await product.save({ session });

      // Add to order items
      orderItems.push({
        productId: product._id,
        size: item.size,
        color: item.color,
        quantity: item.quantity,
      });
    }

    // Create the order
    const orderData = {
      ...payload,
      OrderItems: orderItems,
      customerId: customer._id,
      deliveryAddress: payload.deliveryAddress,
    };

    const order = await Order.create([orderData], { session });
    await session.commitTransaction();

    return order[0];
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

const updateOrderIntoDB = async (
  id: string,
  payload: Partial<TOrder> & { reviews?: TReview | TReview[] } = {},
) => {
  const session = await Order.startSession();
  session.startTransaction();

  try {
    const existingOrder = await Order.findById(id).session(session);
    if (!existingOrder) {
      throw new AppError(status.NOT_FOUND, 'Order not found');
    }

    if (existingOrder.orderStatus !== 'DELIVERED') {
      throw new AppError(
        status.BAD_REQUEST,
        'Only delivered orders can be reviewed',
      );
    }

    // Normalize payload.reviews to array
    const incomingReviews: TReview[] = Array.isArray(payload.reviews)
      ? payload.reviews
      : payload.reviews
        ? [payload.reviews]
        : [];

    // Ensure existing order reviews is always an array
    if (!Array.isArray(existingOrder.reviews)) {
      existingOrder.reviews = [];
    }

    for (const review of incomingReviews) {
      const { productId, rating, comment, userId } = review;

      if (!productId || !userId) continue;

      // ✅ Update Product reviews
      const product = await Product.findById(productId).session(session);
      if (product) {
        if (!Array.isArray(product.reviews)) product.reviews = [];

        product.reviews.push({ userId, rating, comment });

        // Recalculate totalRating
        const total =
          product.reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) ||
          0;
        product.totalRating =
          product.reviews.length > 0 ? total / product.reviews.length : 0;

        await product.save({ session });
      }

      // ✅ Update Order reviews
      existingOrder.reviews.push({ productId, userId, rating, comment });
    }

    await existingOrder.save({ session });
    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

const changeStatusOfOrderIntoDB = async (
  id: string,
  role: string,
  statusPayload: { orderStatus: TOrderStatus },
) => {
  const session = await Order.startSession();
  session.startTransaction();

  try {
    const existingOrder = await Order.findById(id)
      .populate({
        path: 'orderItems.productId',
        model: 'Product',
      })
      .session(session);

    if (!existingOrder) {
      throw new AppError(status.NOT_FOUND, 'Order not found');
    }

    const { orderStatus } = statusPayload;

    if (role === 'user') {
      if (orderStatus !== 'CANCELLED') {
        throw new AppError(
          status.FORBIDDEN,
          'You are only allowed to cancel orders',
        );
      }

      if (existingOrder.orderStatus !== 'PENDING') {
        throw new AppError(
          status.BAD_REQUEST,
          `Order cannot be cancelled once it's in "${existingOrder?.orderStatus}" status`,
        );
      }
    } else if (existingOrder?.orderStatus === 'CANCELLED') {
      if (orderStatus === 'CANCELLED') {
        throw new AppError(
          status.FORBIDDEN,
          'Admins are not allowed to cancel orders',
        );
      }
    } else {
      const allowedNextStatuses =
        allowedStatusTransitions[existingOrder?.orderStatus];
      if (!allowedNextStatuses.includes(orderStatus)) {
        throw new AppError(
          status.BAD_REQUEST,
          `Invalid status transition from "${existingOrder.orderStatus}" to "${orderStatus}"`,
        );
      }
    }

    await Order.findByIdAndUpdate(
      id,
      { orderStatus },
      { new: true, runValidators: true, session },
    ).populate([
      { path: 'customerId', model: 'User' },
      { path: 'orderItems.productId', model: 'Product' },
    ]);

    if (orderStatus === 'CANCELLED') {
      await restoreProductQuantities(existingOrder.orderItems, session);
    }

    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

const deleteOrderFromDB = async (id: string) => {
  const session = await Order.startSession();
  session.startTransaction();

  try {
    const existingOrder = await Order.findById(id).session(session);
    if (!existingOrder) {
      throw new AppError(status.NOT_FOUND, 'Order not found');
    }

    if (existingOrder.orderStatus !== 'PENDING') {
      throw new AppError(
        status.BAD_REQUEST,
        'Only pending orders can be deleted',
      );
    }

    // Mark order as deleted (soft delete)
    await Order.findByIdAndUpdate(id, { isDeleted: true }, { session });

    await session.commitTransaction();
    return null;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

//for this stats:

const getOrderDashboardStats = async () => {
  const stats = await Order.aggregate([
    {
      $facet: {
        // total orders
        totalOrders: [{ $count: 'count' }],

        // total revenue
        totalRevenue: [
          { $group: { _id: null, total: { $sum: '$totalPrice' } } },
        ],

        // orders by status
        ordersByStatus: [
          { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
        ],

        // top selling products
        topProducts: [
          { $unwind: '$orderItems' },
          {
            $group: {
              _id: '$orderItems.productId',
              totalSold: { $sum: '$orderItems.quantity' },
            },
          },
          { $sort: { totalSold: -1 } },
          { $limit: 5 },
        ],

        // sales over time (daily revenue trend)
        salesOverTime: [
          {
            $group: {
              _id: {
                year: { $year: '$createdAt' },
                month: { $month: '$createdAt' },
                day: { $dayOfMonth: '$createdAt' },
              },
              total: { $sum: '$totalPrice' },
              count: { $sum: 1 },
            },
          },
          { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
        ],
      },
    },
  ]);

  return stats[0];
};

export const orderService = {
  allOrderFromDB,
  allOrdersByKwyWordFromDB,
  singleOrderFromDB,
  getOrderDashboardStats,
  createOrderIntoDB,
  updateOrderIntoDB,
  changeStatusOfOrderIntoDB,
  deleteOrderFromDB,
};
