import { Router } from 'express';
import validationRequest from '../../middlewares/validationRequest';
import { productVariantController } from './product-variant.controller';
import { VariantValidation } from './product-variant.validation';
import { auth } from '../../middlewares/auth';
import { ACCESS_ROLE } from '../user/user.constant';

const router = Router();

router.post(
  '/crate-variant',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  validationRequest(VariantValidation.createVariantValidationSchema),
  productVariantController.createProductVariant,
);

router.patch(
  '/update-variant/:id',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  validationRequest(VariantValidation.updateVariantValidationSchema),
  productVariantController.updateSingleProductVariant,
);

router.get('/all-variant', productVariantController.getAllProductVariant);

router.get(
  '/single-variant/:slug',
  productVariantController.getSingleProductVariant,
);

router.delete(
  '/delete-variant/:id',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  productVariantController.deleteSingleProductVariant,
);

export const variantRoute = router;
