import { Router } from 'express';
import { userRoute } from '../modules/user/user.route';
import { authRoute } from '../modules/auth/auth.route';
import { categoryRoute } from '../modules/category/category.route';
import { variantRoute } from '../modules/product-variant/product-variant.route';
import { productRoute } from '../modules/product/product.route';
import { orderRoute } from '../modules/order/order.route';
import { galleryRouter } from '../modules/gallery/gallery.route';
import { advertisementRoute } from '../modules/advertisement/advertisement.route';
import { contentRoute } from '../modules/banner-content/content.route';

const router = Router();

const routeModules = [
  {
    path: '/user',
    route: userRoute,
  },
  {
    path: '/auth',
    route: authRoute,
  },
  {
    path: '/category',
    route: categoryRoute,
  },
  {
    path: '/variant',
    route: variantRoute,
  },
  {
    path: '/product',
    route: productRoute,
  },
  {
    path: '/order',
    route: orderRoute,
  },
  {
    path: '/advertisement',
    route: advertisementRoute,
  },
  {
    path: '/content',
    route: contentRoute,
  },
  {
    path: '/advertisement',
    route: advertisementRoute,
  },
  {
    path: '/gallery',
    route: galleryRouter,
  },
];

routeModules.forEach((route) => router.use(route.path, route?.route));

export default router;
