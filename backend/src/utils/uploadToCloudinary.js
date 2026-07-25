import { Readable } from "stream";
import cloudinary from "../config/cloudinary.js";

export function uploadBuffer(file, folder, resourceType = "auto") {
  if (!file) return Promise.resolve("");
  return new Promise((resolve, reject) => {
    const originalName = file.originalname || "file";
    const lastDot = originalName.lastIndexOf(".");
    const baseName = lastDot > 0 ? originalName.slice(0, lastDot) : originalName;
    const extension = lastDot > 0 ? originalName.slice(lastDot + 1).toLowerCase() : "";
    const safeName = baseName.replace(/[^a-zA-Z0-9-_]/g, "-").slice(0, 80);
    const filenameWithExt = extension ? `${safeName}.${extension}` : safeName;

    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
        use_filename: true,
        unique_filename: true,
        filename_override: filenameWithExt
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result.secure_url);
      }
    );

    const readable = Readable.from(file.buffer);
    
    readable.on("error", (error) => {
      reject(new Error(`Readable stream error: ${error.message}`));
    });

    stream.on("error", (error) => {
      reject(new Error(`Upload stream error: ${error.message}`));
    });

    readable.pipe(stream);
  });
}