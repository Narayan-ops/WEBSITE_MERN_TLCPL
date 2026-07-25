import express from "express";
import { body } from "express-validator";
import { upload } from "../middleware/upload.js";
import { validateUploadedFiles } from "../middleware/upload.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { applicationLimiter, inquiryLimiter, uploadLimiter } from "../middleware/rateLimit.js";
import { validate } from "../middleware/validate.js";
import { uploadBuffer } from "../utils/uploadToCloudinary.js";
import { Product } from "../models/Product.js";
import { Brand } from "../models/Brand.js";
import { Category } from "../models/Category.js";
import { Download } from "../models/Download.js";
import { Job } from "../models/Job.js";
import { Application } from "../models/Application.js";
import { ContactQuery } from "../models/ContactQuery.js";
import { HomePage } from "../models/HomePage.js";
import { AboutSection } from "../models/AboutSection.js";
import { Setting } from "../models/Setting.js";
import { JourneyMilestone } from "../models/JourneyMilestone.js";
import { PageContent } from "../models/PageContent.js";

const router = express.Router();

router.get(
  "/bootstrap",
  asyncHandler(async (req, res) => {
    const [settings, categories, brands] = await Promise.all([
      Setting.findOne(),
      Category.find().sort("name"),
      Brand.find().sort("name")
    ]);
    res.json({ settings, categories, brands });
  })
);

router.get(
  "/home",
  asyncHandler(async (req, res) => {
    const [home, products, brands, categories] = await Promise.all([
      HomePage.findOne().populate("featuredCategories"),
      Product.find({ isActive: true }).populate("category brand").limit(8).sort("-createdAt"),
      Brand.find().sort("name"),
      Category.find().sort("name")
    ]);
    res.json({ home, products, brands, categories });
  })
);

router.get(
  "/about",
  asyncHandler(async (req, res) => {
    res.json(await AboutSection.find().sort("order"));
  })
);

router.get(
  "/journey",
  asyncHandler(async (req, res) => {
    res.json(await JourneyMilestone.find().sort({ date: 1, order: 1 }));
  })
);

router.get(
  "/page-content/:key",
  asyncHandler(async (req, res) => {
    res.json(
      (await PageContent.findOne({ key: req.params.key })) || { key: req.params.key, content: {} }
    );
  })
);

router.get(
  "/products",
  asyncHandler(async (req, res) => {
    const filter = { isActive: true };
    if (req.query.category) {
      if (!/^[0-9a-f]{24}$/i.test(req.query.category)) {
        return res.status(400).json({ message: "Invalid category ID format" });
      }
      filter.category = req.query.category;
    }
    if (req.query.brand) {
      if (!/^[0-9a-f]{24}$/i.test(req.query.brand)) {
        return res.status(400).json({ message: "Invalid brand ID format" });
      }
      filter.brand = req.query.brand;
    }
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, parseInt(req.query.limit) || 20);
    const skip = (page - 1) * limit;
    const [products, total] = await Promise.all([
      Product.find(filter).populate("category brand").sort("brandName").skip(skip).limit(limit),
      Product.countDocuments(filter)
    ]);
    res.json({ products, total, page, limit, totalPages: Math.ceil(total / limit) });
  })
);

router.get(
  "/products/:slug",
  asyncHandler(async (req, res) => {
    const product = await Product.findOne({ slug: req.params.slug, isActive: true }).populate(
      "category brand"
    );
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  })
);

router.get(
  "/brands",
  asyncHandler(async (req, res) => {
    res.json(await Brand.find().sort("name"));
  })
);

router.get(
  "/brands/:slug/products",
  asyncHandler(async (req, res) => {
    const result = await Brand.aggregate([
      { $match: { slug: req.params.slug } },
      {
        $lookup: {
          from: "products",
          let: { brandId: "$_id" },
          pipeline: [
            { $match: { $expr: { $eq: ["$brand", "$$brandId"] }, isActive: true } },
            {
              $lookup: {
                from: "categories",
                localField: "category",
                foreignField: "_id",
                as: "category"
              }
            },
            { $lookup: { from: "brands", localField: "brand", foreignField: "_id", as: "brand" } },
            { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
            { $unwind: { path: "$brand", preserveNullAndEmptyArrays: true } },
            { $sort: { brandName: 1 } }
          ],
          as: "products"
        }
      }
    ]);
    if (!result.length) return res.status(404).json({ message: "Brand not found" });
    res.json({ brand: result[0], products: result[0].products });
  })
);

router.get(
  "/downloads",
  asyncHandler(async (req, res) => {
    res.json(await Download.find({ isActive: true }).sort("-createdAt"));
  })
);

router.get(
  "/jobs",
  asyncHandler(async (req, res) => {
    res.json(await Job.find({ isOpen: true }).sort("-createdAt"));
  })
);

router.post(
  "/applications",
  applicationLimiter,
  uploadLimiter,
  upload.single("resume"),
  validateUploadedFiles,
  [
    body("job").isMongoId().withMessage("A valid job is required"),
    body("name").trim().isLength({ min: 2, max: 100 }).withMessage("Name must be 2-100 characters"),
    body("phone")
      .trim()
      .matches(/^[0-9+()\-\s]{7,20}$/)
      .withMessage("A valid phone number is required"),
    body("resumeUrl")
      .optional({ values: "falsy" })
      .isURL({ protocols: ["https"], require_protocol: true })
      .withMessage("Resume URL must be HTTPS"),
    body().custom((value, { req }) => {
      if (req.file || value.resumeUrl) return true;
      throw new Error("A resume file or HTTPS resume URL is required");
    })
  ],
  validate,
  asyncHandler(async (req, res) => {
    const resumeUrl = req.file
      ? await uploadBuffer(req.file, "pharma/resumes", "raw")
      : req.body.resumeUrl;
    const application = await Application.create({ ...req.body, resumeUrl });
    res.status(201).json(application);
  })
);

router.post(
  "/inquiries",
  inquiryLimiter,
  [
    body("type")
      .isIn(["general", "distributor", "doctor"])
      .withMessage("A valid inquiry type is required"),
    body("name").trim().isLength({ min: 2, max: 100 }).withMessage("Name must be 2-100 characters"),
    body("phone")
      .trim()
      .matches(/^[0-9+()\-\s]{7,20}$/)
      .withMessage("A valid phone number is required"),
    body("email")
      .optional({ values: "falsy" })
      .isEmail()
      .normalizeEmail()
      .withMessage("A valid email is required"),
    body(["message", "company", "city", "state", "gst", "hospital", "interestedProduct"])
      .optional({ values: "falsy" })
      .trim()
      .isLength({ max: 2000 })
      .withMessage("Text is too long")
  ],
  validate,
  asyncHandler(async (req, res) => {
    const query = await ContactQuery.create(req.body);
    res.status(201).json(query);
  })
);

export default router;
