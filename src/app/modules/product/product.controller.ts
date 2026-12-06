import { RequestHandler } from 'express';
import status from 'http-status';
import catchAsync from '../../utils/catchAsync';
import { productService } from './product.service';
import sendResponse from '../../utils/sendResponse';

const createProduct: RequestHandler = catchAsync(async (req, res) => {
  const product = req.body;
  const creator = req.user.id;
  const result = await productService.createProductIntoDB(product, creator);
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Product created successfully',
    data: result,
  });
});

const updateProduct: RequestHandler = catchAsync(async (req, res) => {
  const id = req.params.id;
  const data = req.body;
  const result = await productService.updateProductIntoDB(id, data);
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Product updated successfully',
    data: result,
  });
});

const allProduct: RequestHandler = catchAsync(async (req, res) => {
  const { query } = req;
  const result = await productService.getAllProductsFromDB(query);
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Products retrieved successfully',
    data: result,
  });
});

const singleProduct: RequestHandler = catchAsync(async (req, res) => {
  const { slug } = req.params;
  const result = await productService.getSingleProductFromDB(slug);
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Product retrieved successfully',
    data: result,
  });
});

const deleteProduct: RequestHandler = catchAsync(async (req, res) => {
  const id = req.params.id;
  await productService.deleteProductFromDB(id);
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Product deleted successfully',
    data: null,
  });
});

const productByKeyWord: RequestHandler = catchAsync(async (req, res) => {
  const { query } = req;
  let fields = {};
  fields = JSON.parse(req.headers.params as string);
  const result = await productService.getAllProductByKeyWordFromDB(
    fields,
    query,
  );

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'products retrieved successfully',
    data: result,
  });
});

const productStats: RequestHandler = catchAsync(async (req, res) => {
  const result = await productService.getProductDashboardStats();
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Products stats retrieved successfully',
    data: result,
  });
});

export const productController = {
  createProduct,
  updateProduct,
  allProduct,
  singleProduct,
  productStats,
  deleteProduct,
  productByKeyWord,
};
