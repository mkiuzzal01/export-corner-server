/* eslint-disable @typescript-eslint/no-explicit-any */
import cloudinary from './cloudinary';

export const deleteImageFromCloudinary = async (publicId: string) => {
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
  } catch (error: any) {
    throw new Error(`Failed to delete image from Cloudinary: ${error.message}`);
  }
};
