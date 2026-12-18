import { Router } from 'express';
import { userController } from './user.controller';
import { updateUserValidationSchema } from './user.validation';
import validationRequest from '../../middlewares/validationRequest';
import { ACCESS_ROLE } from './user.constant';
import { auth } from '../../middlewares/auth';

const route = Router();

route.get(
  '/all-user',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  userController.getAllUsers,
);
route.get('/user/:id', userController.getSingleUser);
route.get('/single-user/:slug', userController.getSingleBySlugUser);
route.post('/create-user', userController.createUser);
route.patch(
  '/update-user/:id',
  auth(ACCESS_ROLE.user),
  validationRequest(updateUserValidationSchema),
  userController.updateUser,
);
route.delete(
  '/delete-user/:id',
  userController.deleteUser,
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
);

route.get(
  '/user-stats',
  userController.userStats,
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
);

export const userRoute = route;
