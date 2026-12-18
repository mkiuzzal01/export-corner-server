import { RequestHandler } from 'express';
import status from 'http-status';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import { contentService } from './content.service';

const createContent: RequestHandler = catchAsync(async (req, res) => {
  const payload = req.body;
  const result = await contentService.createContentIntoDB(payload);
  sendResponse(res, {
    success: true,
    statusCode: status.CREATED,
    message: 'Content created successfully',
    data: result,
  });
});

const allContent: RequestHandler = catchAsync(async (req, res) => {
  const { query } = req;
  const result = await contentService.allContentFromDB(query);
  sendResponse(res, {
    success: true,
    statusCode: status.OK,
    message: 'Contents fetched successfully',
    data: result,
  });
});

const singleContent: RequestHandler = catchAsync(async (req, res) => {
  const { slug } = req.params;
  const result = await contentService.singleContentFromDB(slug);

  sendResponse(res, {
    success: true,
    statusCode: status.OK,
    message: 'Content fetched successfully',
    data: result,
  });
});

const updateContent: RequestHandler = catchAsync(async (req, res) => {
  const { id } = req.params;
  const payload = req.body;
  const result = await contentService.updateContentIntoDB(id, payload);

  sendResponse(res, {
    success: true,
    statusCode: status.OK,
    message: 'Content updated successfully',
    data: result,
  });
});

const deleteContent: RequestHandler = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await contentService.deleteContentFromDB(id);

  sendResponse(res, {
    success: true,
    statusCode: status.OK,
    message: 'Content deleted successfully',
    data: result,
  });
});

export const contentController = {
  allContent,
  singleContent,
  createContent,
  updateContent,
  deleteContent,
};
