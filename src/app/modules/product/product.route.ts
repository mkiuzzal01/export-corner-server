import { Router } from 'express';
import { productController } from './product.controller';
import validationRequest from '../../middlewares/validationRequest';
import { auth } from '../../middlewares/auth';
import { productValidation } from './product.validation';
import { ACCESS_ROLE } from '../user/user.constant';

const route = Router();

route.get('/all-product', productController.allProduct);
route.get('/single-product/:slug', productController.singleProduct);
route.post(
  '/create-product',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  validationRequest(productValidation.createProductValidationSchema),
  productController.createProduct,
);
route.patch(
  '/update-product/:id',
  validationRequest(productValidation.updateProductValidationSchema),
  productController.updateProduct,
);
route.delete(
  '/delete-product/:id',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  productController.deleteProduct,
);

route.get('/product-by-key-word', productController.productByKeyWord);

route.get(
  '/product-stats',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  productController.productStats,
);

export const productRoute = route;
