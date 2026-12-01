import { v2 as cloudinary } from 'cloudinary';
import fs from "node:fs/promises";
import "dotenv/config";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const imageUpload = async (filename, type = 'image') => {
  const result = await cloudinary.uploader.upload(filename,{
    resource_type : type
  });
  await fs.unlink(filename);
  return result;
};

export default imageUpload