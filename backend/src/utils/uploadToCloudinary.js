import { Readable } from "stream";
import cloudinary from "../config/cloudinary.js";

export function uploadBuffer(file, folder, resourceType = "auto") {
  if (!file) return Promise.resolve("");

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: resourceType },
      (error, result) => {
        if (error) reject(error);
        else resolve(result.secure_url);
      }
    );

    Readable.from(file.buffer).pipe(stream);
  });
}
