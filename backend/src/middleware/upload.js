import multer from "multer";

const storage = multer.memoryStorage();
const imageFields = new Set(["logo", "image", "heroImage", "companyLogo", "favicon", "images"]);
const pdfFields = new Set(["file", "visualAidPdf"]);
const resumeMimeTypes = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
]);
const imageMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

function fileFilter(req, file, callback) {
  const allowed = imageFields.has(file.fieldname)
    ? imageMimeTypes
    : pdfFields.has(file.fieldname)
      ? new Set(["application/pdf"])
      : file.fieldname === "resume"
        ? resumeMimeTypes
        : new Set();
  if (!allowed.has(file.mimetype))
    return callback(new multer.MulterError("LIMIT_UNEXPECTED_FILE", file.fieldname));
  callback(null, true);
}

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 8 * 1024 * 1024, files: 10, fields: 30, fieldSize: 64 * 1024 }
});

function startsWith(buffer, signature) {
  return buffer.subarray(0, signature.length).equals(Buffer.from(signature));
}

function isValidImage(buffer) {
  return (
    startsWith(buffer, [0xff, 0xd8, 0xff]) ||
    startsWith(buffer, [0x89, 0x50, 0x4e, 0x47]) ||
    (buffer.subarray(0, 4).toString() === "RIFF" && buffer.subarray(8, 12).toString() === "WEBP")
  );
}

function isValidFile(file) {
  if (imageFields.has(file.fieldname)) return isValidImage(file.buffer);
  if (pdfFields.has(file.fieldname)) return startsWith(file.buffer, "%PDF-");
  if (file.fieldname === "resume")
    return (
      startsWith(file.buffer, "%PDF-") ||
      startsWith(file.buffer, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]) ||
      startsWith(file.buffer, [0x50, 0x4b, 0x03, 0x04])
    );
  return false;
}

export function validateUploadedFiles(req, res, next) {
  const files = req.file
    ? [req.file]
    : Array.isArray(req.files)
      ? req.files
      : Object.values(req.files || {}).flat();
  if (files.some((file) => !isValidFile(file)))
    return res
      .status(422)
      .json({ message: "One or more uploaded files are not valid for their selected type." });
  next();
}
