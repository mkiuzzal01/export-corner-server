import { Router } from 'express';
import { contentController } from './content.controller';
import { contentValidation } from './content.validation';
import validationRequest from '../../middlewares/validationRequest';
import { ACCESS_ROLE } from '../user/user.constant';
import { auth } from '../../middlewares/auth';

const route = Router();

route.get('/all-content', contentController.allContent);
route.get('/single-content/:slug', contentController.singleContent);
route.post(
  '/create-content',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  validationRequest(contentValidation.createContentZodSchema),
  contentController.createContent,
);
route.patch(
  '/update-content/:id',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  validationRequest(contentValidation.updateContentZodSchema),
  contentController.updateContent,
);
route.delete('/delete-content/:id', contentController.deleteContent);

export const contentRoute = route;
