import { RequestHandler } from 'express';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import status from 'http-status';
import { advertisementService } from './advertisement.service';

const createAdvertisement: RequestHandler = catchAsync(async (req, res) => {
  const payload = req.body;
  const result = await advertisementService.createAdvertisementIntoDB(payload);
  sendResponse(res, {
    statusCode: status.CREATED,
    success: true,
    message: 'Advertisement created successfully',
    data: result,
  });
});

const updateAdvertisement: RequestHandler = catchAsync(async (req, res) => {
  const { id } = req.params;
  const payload = req.body;
  const result = await advertisementService.updateAdvertisementIntoDB(
    id,
    payload,
  );
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Advertisement updated successfully',
    data: result,
  });
});

const deleteAdvertisement: RequestHandler = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await advertisementService.deleteAdvertisementFromDB(id);
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Advertisement deleted successfully',
    data: result,
  });
});

const allAdvertisements: RequestHandler = catchAsync(async (req, res) => {
  const { query } = req;
  const result = await advertisementService.allAdvertisementFromDB(query);
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'All advertisements fetched successfully',
    data: result,
  });
});

const singleAdvertisement: RequestHandler = catchAsync(async (req, res) => {
  const { slug } = req.params;
  const result = await advertisementService.singleAdvertisementFromDB(slug);
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Advertisement fetched successfully',
    data: result,
  });
});

export const advertisementController = {
  createAdvertisement,
  updateAdvertisement,
  deleteAdvertisement,
  allAdvertisements,
  singleAdvertisement,
};
