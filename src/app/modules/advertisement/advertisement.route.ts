import { Router } from 'express';
import { advertisementController } from './advertisement.controller';
import validationRequest from '../../middlewares/validationRequest';
import { advertisementValidation } from './advertisement.validation';
import { ACCESS_ROLE } from '../user/user.constant';
import { auth } from '../../middlewares/auth';

const route = Router();

route.get('/all-advertisement', advertisementController.allAdvertisements);
route.get(
  '/single-advertisement/:slug',
  advertisementController.singleAdvertisement,
);
route.post(
  '/create-advertisement',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  validationRequest(advertisementValidation.createAdvertisementZodSchema),
  advertisementController.createAdvertisement,
);
route.patch(
  '/update-advertisement/:id',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  validationRequest(advertisementValidation.updateAdvertisementZodSchema),
  advertisementController.updateAdvertisement,
);
route.delete(
  '/delete-advertisement/:id',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  advertisementController.deleteAdvertisement,
);

export const advertisementRoute = route;
