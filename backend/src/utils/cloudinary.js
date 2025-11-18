// backend/src/utils/cloudinary.js
import { v2 as cloudinary } from "cloudinary";
import fs from "fs/promises";
import dotenv from "dotenv";
dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Upload local file to Cloudinary and remove local file afterwards.
 * @param {string} localFilePath - full path to local file
 * @param {object} options - optional uploader options (folder, resource_type...)
 * @returns {object} { url, public_id }
 */
const uploadOnCloudinary = async (localFilePath, options = {}) => {
  if (!localFilePath) return null;

  try {
    const res = await cloudinary.uploader.upload(localFilePath, {
      resource_type: "image",
      folder: options.folder || "indie-market/avatars",
      ...options,
    });

    return {
      url: res.secure_url || res.url,
      public_id: res.public_id,
      raw: res, // if caller needs full response
    };
  } catch (err) {
    // throw so controller middleware can send appropriate ApiError
    throw err;
  } finally {
    // always attempt to remove local file (if it exists)
    try {
      await fs.unlink(localFilePath);
    } catch (e) {
      // ignore if file doesn't exist or unlink fails
      // optionally log in production
      // console.warn('Failed to remove local file', localFilePath, e);
    }
  }
};

export default uploadOnCloudinary;
