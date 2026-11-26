import { RequestHandler } from 'express';
import { orderService } from './order.service';
import status from 'http-status';
import sendResponse from '../../utils/sendResponse';
import catchAsync from '../../utils/catchAsync';

const allOrder: RequestHandler = catchAsync(async (req, res) => {
  const { query } = req;
  const result = await orderService.allOrderFromDB(query);
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'All order retrieve successfully',
    data: result,
  });
});

const allOrderByKeyWord: RequestHandler = catchAsync(async (req, res) => {
  const { query } = req;
  let fields = {};
  fields = JSON.parse(req.headers.params as string);
  const result = await orderService.allOrdersByKwyWordFromDB(fields, query);

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Order retrieved successfully',
    data: result,
  });
});

const singleOrder: RequestHandler = catchAsync(async (req, res) => {
  const { slug } = req.params;
  const result = await orderService.singleOrderFromDB(slug);
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'The order fetch successfully',
    data: result,
  });
});

const createOrder: RequestHandler = catchAsync(async (req, res) => {
  const data = req.body;
  const { id } = req.user;
  const result = await orderService.createOrderIntoDB(data, id);
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'The order create successfully',
    data: result,
  });
});

const updateOrder: RequestHandler = catchAsync(async (req, res) => {
  const id = req.params.id;
  const data = req.body;
  const result = await orderService.updateOrderIntoDB(id, data);
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'The order update successfully',
    data: result,
  });
});

const changeOrderStatus: RequestHandler = catchAsync(async (req, res) => {
  const id = req.params.id;
  const data = req.body;
  const { role } = req.user;
  const result = await orderService.changeStatusOfOrderIntoDB(id, role, data);
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'The status update successfully',
    data: result,
  });
});

const deleteOrder: RequestHandler = catchAsync(async (req, res) => {
  const id = req.params.id;
  const result = await orderService.deleteOrderFromDB(id);
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'The order delete successfully',
    data: result,
  });
});

const orderStats: RequestHandler = catchAsync(async (req, res) => {
  const result = await orderService.getOrderDashboardStats();
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'The order stats retrieve  successfully',
    data: result,
  });
});

export const orderController = {
  allOrder,
  allOrderByKeyWord,
  singleOrder,
  orderStats,
  createOrder,
  updateOrder,
  changeOrderStatus,
  deleteOrder,
};
