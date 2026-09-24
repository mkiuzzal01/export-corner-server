import cloudinary from './cloudinary';

export const sendImageToCloudinary = async (
  imageName: string,
  buffer: Buffer,
) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'gallery', public_id: imageName },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      },
    );
    stream.end(buffer);
  });
};
