import { Router } from 'express';
import { auth } from '../../middlewares/auth';
import { orderController } from './order.controller';
import validationRequest from '../../middlewares/validationRequest';
import {
  changeOrderStatusSchema,
  createOrderSchema,
  updateOrderSchema,
} from './order.validation';
import { ACCESS_ROLE } from '../user/user.constant';

const route = Router();

route.get(
  '/all-order',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  orderController.allOrder,
);

route.get(
  '/all-order-by-key-word',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin, ACCESS_ROLE?.user),
  orderController.allOrderByKeyWord,
);

route.get(
  '/single-order/:slug',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin, ACCESS_ROLE?.user),
  orderController.singleOrder,
);

route.post(
  '/create-order',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin, ACCESS_ROLE?.user),
  validationRequest(createOrderSchema),
  orderController.createOrder,
);

route.patch(
  '/update-order/:id',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin, ACCESS_ROLE?.user),
  validationRequest(updateOrderSchema),
  orderController.updateOrder,
);

route.patch(
  '/change-status/:id',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin, ACCESS_ROLE?.user),
  validationRequest(changeOrderStatusSchema),
  orderController.changeOrderStatus,
);

route.delete(
  '/delete-order/:id',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  orderController.deleteOrder,
);

route.get(
  '/order-stats',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  orderController.orderStats,
);

export const orderRoute = route;
