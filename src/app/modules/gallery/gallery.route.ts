import { NextFunction, Request, Response, Router } from 'express';
import { galleryController } from './gallery.controller';
import { auth } from '../../middlewares/auth';
import { ACCESS_ROLE } from '../user/user.constant';
import { upload } from '../../utils/multerCloudinary';

const route = Router();

//this is folder:
route.get(
  '/all-folder',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  galleryController.allFolder,
);
route.get(
  '/single-folder/:id',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  galleryController.singleFolder,
);
route.post(
  '/create-folder',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  galleryController.createFolder,
);
route.patch(
  '/update-folder/:id',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  galleryController.updateFolder,
);
route.delete(
  '/delete-folder/:id',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  galleryController.deleteFolder,
);

//this is photo route:
route.get(
  '/all-photo',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  galleryController.allPhoto,
);
route.get('/single-photo/:id', galleryController.singlePhoto);
route.post(
  '/create-photo',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  upload.array('files', 10),
  (req: Request, res: Response, next: NextFunction) => {
    req.body = JSON.parse(req.body.data);
    next();
  },
  galleryController.createPhoto,
);
route.patch(
  '/update-photo/:id',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  galleryController.updatePhoto,
);
route.delete(
  '/delete-photo/:id',
  auth(ACCESS_ROLE.superAdmin, ACCESS_ROLE.admin),
  galleryController.deletePhoto,
);

export const galleryRouter = route;
