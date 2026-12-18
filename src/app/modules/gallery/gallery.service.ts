/* eslint-disable @typescript-eslint/no-explicit-any */
import status from 'http-status';
import AppError from '../../errors/AppError';
import { TFolder, TPhoto } from './gallery.interface';
import { Folder, Photo } from './gallery.model';
import QueryBuilder from '../../builder/QueryBuilder';
import {
  folderSearchableField,
  photoSearchableFields,
} from './gallery.constant';
import { deleteImageFromCloudinary } from '../../utils/deleteImageFromCloudinary';
import { sendImageToCloudinary } from '../../utils/sendImageToCloudinary';

//this is for folder:
const allFolderFromDB = async (query: Record<string, unknown>) => {
  const folderQuery = new QueryBuilder(Folder.find(), query).search(
    folderSearchableField,
  );
  const meta = await folderQuery.countTotal();
  const result = await folderQuery.modelQuery;
  return {
    meta,
    result,
  };
};

const singleFolderFromDB = async (id: string) => {
  const result = await Folder.findById(id);
  if (!result) {
    throw new AppError(status.NOT_FOUND, 'The folder not found');
  }
  return result;
};

const createFolderIntoDB = async (payload: TFolder) => {
  const result = await Folder.create(payload);
  return result;
};

const updateFolderIntoDB = async (payload: Partial<TFolder>, id: string) => {
  const result = await Folder.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });

  if (!result) {
    throw new AppError(status.NOT_FOUND, 'The folder not found');
  }

  return result;
};

const deleteFolderFromDB = async (id: string) => {
  const result = await Folder.findByIdAndDelete(id);
  if (!result) {
    throw new AppError(status.NOT_FOUND, 'The folder not found');
  }
  return null;
};

//this is for image:

const allPhotoFromDB = async (query: Record<string, unknown>) => {
  const imageQuery = new QueryBuilder(Photo.find(), query)
    .search(photoSearchableFields)
    .fields()
    .filter()
    .paginate()
    .sort();
  const meta = await imageQuery.countTotal();
  const result = await imageQuery.modelQuery;
  return { meta, result };
};

const singlePhotoFromDB = async (id: string) => {
  const isExistPhoto = await Photo.findById(id);
  if (!isExistPhoto) {
    throw new AppError(status.NOT_FOUND, 'The photo not found');
  }
  return isExistPhoto;
};

const createPhotoIntoDB = async (
  payload: TPhoto,
  files: Express.Multer.File[],
) => {
  const folder = await Folder.findById(payload.folderId);
  if (!folder) throw new AppError(status.NOT_FOUND, 'Folder not found');

  const docs = [];
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const name = payload.photoName[i] || file.originalname;

    const uploadResult: any = await sendImageToCloudinary(name, file.buffer);

    docs.push({
      folderId: payload.folderId,
      photoName: name,
      photo: {
        publicId: uploadResult.public_id,
        url: uploadResult.secure_url,
      },
    });
  }

  return await Photo.insertMany(docs);
};

const updatePhotoIntoDB = async (payload: Partial<TPhoto>, id: string) => {
  const result = await Photo.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });

  if (!result) {
    throw new AppError(status.NOT_FOUND, 'The photo not found');
  }

  return result;
};

const deletePhotoFromDB = async (id: string) => {
  const photo = await Photo.findById(id);
  if (!photo) throw new AppError(status.NOT_FOUND, 'Photo not found');

  await deleteImageFromCloudinary(photo.photo.publicId);
  await Photo.findByIdAndDelete(id);

  return null;
};

export const galleryService = {
  allFolderFromDB,
  singleFolderFromDB,
  createFolderIntoDB,
  updateFolderIntoDB,
  deleteFolderFromDB,
  //this is photo service:
  createPhotoIntoDB,
  updatePhotoIntoDB,
  deletePhotoFromDB,
  allPhotoFromDB,
  singlePhotoFromDB,
};
