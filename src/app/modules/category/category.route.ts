import { Router } from 'express';
import validationRequest from '../../middlewares/validationRequest';
import { categoryValidation } from './category.validation';
import { categoryController } from './category.controller';
import { ACCESS_ROLE } from '../user/user.constant';
import { auth } from '../../middlewares/auth';

const router = Router();

// ======================= Main Category Routes =======================

router.get('/all-main-category', categoryController.getAllMainCategories);

router.get(
  '/single-main-category/:slug',
  categoryController.singleMainCategory,
);

router.post(
  '/create-main-category',
  validationRequest(categoryValidation.createMainCategory),
  categoryController.createMainCategory,
);

router.patch(
  '/update-main-category/:slug',
  validationRequest(categoryValidation.updateMainCategory),
  categoryController.updateMainCategory,
);

router.delete(
  '/delete-main-category/:id',
  categoryController.deleteMainCategory,
);

// ======================= Category Routes =======================

router.get('/all-category', categoryController.getAllCategories);

router.get('/single-category/:slug', categoryController.getSingleCategory);

router.post(
  '/create-category',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  validationRequest(categoryValidation.createCategory),
  categoryController.createCategory,
);

router.patch(
  '/update-category/:slug',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  validationRequest(categoryValidation.updateCategory),
  categoryController.updateCategory,
);

router.delete('/delete-category/:id', categoryController.deleteCategory);

// ======================= Sub Category Routes =======================

router.get('/all-sub-category', categoryController.getAllSubCategories);

router.get(
  '/single-sub-category/:slug',
  categoryController.getSingleSubCategory,
);

router.post(
  '/create-sub-category',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  validationRequest(categoryValidation.createSubCategory),
  categoryController.createSubCategory,
);

router.patch(
  '/update-sub-category/:slug',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  validationRequest(categoryValidation.updateSubCategory),
  categoryController.updateSubCategory,
);

router.delete(
  '/delete-sub-category/:id',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  categoryController.deleteSubCategory,
);

export const categoryRoute = router;
