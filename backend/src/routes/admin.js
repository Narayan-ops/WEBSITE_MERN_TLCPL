import express from "express";
import { body, param } from "express-validator";
import { upload } from "../middleware/upload.js";
import { validateUploadedFiles } from "../middleware/upload.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/role.js";
import { requireCsrf } from "../middleware/csrf.js";
import { uploadLimiter } from "../middleware/rateLimit.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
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
import { makeSlug } from "../utils/slug.js";

const router = express.Router();
router.use(requireAuth);
router.use(requireRole(["admin", "marketing"]));
router.use(requireCsrf);

const id = () => param("id").isMongoId().withMessage("Invalid record ID");
const optionalHttpsUrl = (field) =>
  body(field)
    .optional({ values: "falsy" })
    .isURL({ protocols: ["https"], require_protocol: true })
    .withMessage(`${field} must be an HTTPS URL`);
const requiredText = (field, max = 500) =>
  body(field)
    .trim()
    .isLength({ min: 1, max })
    .withMessage(`${field} is required and must be at most ${max} characters`);
const imageUrlList = body("imageUrls")
  .optional({ values: "falsy" })
  .custom((value) => {
    const urls = String(value)
      .split(/\r?\n/)
      .map((url) => url.trim())
      .filter(Boolean);
    if (urls.length > 10) throw new Error("A journey event can have at most 10 image URLs");
    if (
      urls.some((url) => {
        try {
          return new URL(url).protocol !== "https:";
        } catch {
          return true;
        }
      })
    )
      throw new Error("Each image URL must be an HTTPS URL");
    return true;
  });

router.get(
  "/dashboard",
  asyncHandler(async (req, res) => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const [todayInquiries, pendingApplications] = await Promise.all([
      ContactQuery.countDocuments({ createdAt: { $gte: start }, status: "new" }),
      Application.countDocuments({ status: "new" })
    ]);
    res.json({ todayInquiries, pendingApplications });
  })
);

router
  .route("/categories")
  .get(
    asyncHandler(async (req, res) => {
      const page = Math.max(1, parseInt(req.query.page) || 1);
      const limit = Math.min(100, parseInt(req.query.limit) || 20);
      const skip = (page - 1) * limit;
      const [categories, total] = await Promise.all([
        Category.find().sort("name").skip(skip).limit(limit),
        Category.countDocuments()
      ]);
      res.json({ categories, total, page, limit, totalPages: Math.ceil(total / limit) });
    })
  )
  .post(
    [requiredText("name", 100)],
    validate,
    asyncHandler(async (req, res) => res.status(201).json(await Category.create(req.body)))
  );

router.delete(
  "/categories/:id",
  id(),
  validate,
  asyncHandler(async (req, res) => {
    const used = await Product.exists({ category: req.params.id });
    if (used)
      return res
        .status(400)
        .json({ message: "This category is used by a product and cannot be deleted." });
    await Category.findByIdAndDelete(req.params.id);
    res.status(204).end();
  })
);

router.put(
  "/categories/:id",
  [id(), requiredText("name", 100)],
  validate,
  asyncHandler(async (req, res) => {
    res.json(
      await Category.findByIdAndUpdate(
        req.params.id,
        { name: req.body.name, slug: makeSlug(req.body.name) },
        { new: true, runValidators: true }
      )
    );
  })
);

router
  .route("/brands")
  .get(
    asyncHandler(async (req, res) => {
      const page = Math.max(1, parseInt(req.query.page) || 1);
      const limit = Math.min(100, parseInt(req.query.limit) || 20);
      const skip = (page - 1) * limit;
      const [brands, total] = await Promise.all([
        Brand.find().sort("name").skip(skip).limit(limit),
        Brand.countDocuments()
      ]);
      res.json({ brands, total, page, limit, totalPages: Math.ceil(total / limit) });
    })
  )
  .post(
    uploadLimiter,
    upload.single("logo"),
    validateUploadedFiles,
    [requiredText("name", 150), optionalHttpsUrl("logoUrl")],
    validate,
    asyncHandler(async (req, res) => {
      const logoUrl = req.file ? await uploadBuffer(req.file, "pharma/brands") : req.body.logoUrl;
      res.status(201).json(await Brand.create({ ...req.body, logoUrl }));
    })
  );

router.put(
  "/brands/:id",
  uploadLimiter,
  upload.single("logo"),
  validateUploadedFiles,
  [id(), requiredText("name", 150), optionalHttpsUrl("logoUrl")],
  validate,
  asyncHandler(async (req, res) => {
    const logoUrl = req.file ? await uploadBuffer(req.file, "pharma/brands") : req.body.logoUrl;
    const brand = await Brand.findByIdAndUpdate(
      req.params.id,
      { ...req.body, logoUrl, ...(req.body.name ? { slug: makeSlug(req.body.name) } : {}) },
      { new: true, runValidators: true }
    );
    res.json(brand);
  })
);

router.delete(
  "/brands/:id",
  id(),
  validate,
  asyncHandler(async (req, res) => {
    const used = await Product.exists({ brand: req.params.id });
    if (used)
      return res
        .status(400)
        .json({ message: "This brand is used by a product and cannot be deleted." });
    await Brand.findByIdAndDelete(req.params.id);
    res.status(204).end();
  })
);

router
  .route("/products")
  .get(
    asyncHandler(async (req, res) => {
      const page = Math.max(1, parseInt(req.query.page) || 1);
      const limit = Math.min(100, parseInt(req.query.limit) || 20);
      const skip = (page - 1) * limit;
      const [products, total] = await Promise.all([
        Product.find().populate("category brand").sort("-createdAt").skip(skip).limit(limit),
        Product.countDocuments()
      ]);
      res.json({ products, total, page, limit, totalPages: Math.ceil(total / limit) });
    })
  )
  .post(
    uploadLimiter,
    upload.fields([
      { name: "image", maxCount: 1 },
      { name: "visualAidPdf", maxCount: 1 }
    ]),
    validateUploadedFiles,
    [
      requiredText("brandName", 150),
      requiredText("genericName", 150),
      requiredText("composition", 500),
      requiredText("packSize", 100),
      requiredText("description", 5000),
      body("category").isMongoId().withMessage("A valid category is required"),
      body("brand").isMongoId().withMessage("A valid brand is required"),
      body("dosageForm")
        .isIn(["Tablet", "Syrup", "Injection", "Sachet", "Ointment"])
        .withMessage("Invalid dosage form"),
      optionalHttpsUrl("imageUrl"),
      optionalHttpsUrl("visualAidPdfUrl")
    ],
    validate,
    asyncHandler(async (req, res) => {
      const imageUrl = req.files?.image?.[0]
        ? await uploadBuffer(req.files.image[0], "pharma/products")
        : req.body.imageUrl;
      const visualAidPdfUrl = req.files?.visualAidPdf?.[0]
        ? await uploadBuffer(req.files.visualAidPdf[0], "pharma/visual-aids", "raw")
        : req.body.visualAidPdfUrl;
      const product = await Product.create({ ...req.body, imageUrl, visualAidPdfUrl });
      res.status(201).json(product);
    })
  );

router.put(
  "/products/:id",
  uploadLimiter,
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "visualAidPdf", maxCount: 1 }
  ]),
  validateUploadedFiles,
  [
    id(),
    requiredText("brandName", 150),
    requiredText("genericName", 150),
    requiredText("composition", 500),
    requiredText("packSize", 100),
    requiredText("description", 5000),
    body("category").isMongoId().withMessage("A valid category is required"),
    body("brand").isMongoId().withMessage("A valid brand is required"),
    body("dosageForm")
      .isIn(["Tablet", "Syrup", "Injection", "Sachet", "Ointment"])
      .withMessage("Invalid dosage form"),
    optionalHttpsUrl("imageUrl"),
    optionalHttpsUrl("visualAidPdfUrl")
  ],
  validate,
  asyncHandler(async (req, res) => {
    const imageUrl = req.files?.image?.[0]
      ? await uploadBuffer(req.files.image[0], "pharma/products")
      : req.body.imageUrl;
    const visualAidPdfUrl = req.files?.visualAidPdf?.[0]
      ? await uploadBuffer(req.files.visualAidPdf[0], "pharma/visual-aids", "raw")
      : req.body.visualAidPdfUrl;
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      {
        ...req.body,
        imageUrl,
        visualAidPdfUrl,
        ...(req.body.brandName ? { slug: makeSlug(req.body.brandName) } : {})
      },
      { new: true, runValidators: true }
    );
    res.json(product);
  })
);

router.patch(
  "/products/:id/archive",
  id(),
  validate,
  asyncHandler(async (req, res) => {
    res.json(await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true }));
  })
);

router
  .route("/downloads")
  .get(
    asyncHandler(async (req, res) => {
      const page = Math.max(1, parseInt(req.query.page) || 1);
      const limit = Math.min(100, parseInt(req.query.limit) || 20);
      const skip = (page - 1) * limit;
      const [downloads, total] = await Promise.all([
        Download.find().sort("-createdAt").skip(skip).limit(limit),
        Download.countDocuments()
      ]);
      res.json({ downloads, total, page, limit, totalPages: Math.ceil(total / limit) });
    })
  )
  .post(
    uploadLimiter,
    upload.single("file"),
    validateUploadedFiles,
    [
      requiredText("label", 150),
      body("type").isIn(["catalogue", "pricelist", "profile"]).withMessage("Invalid download type"),
      optionalHttpsUrl("fileUrl"),
      body().custom((value, { req }) => {
        if (req.file || value.fileUrl) return true;
        throw new Error("Upload a PDF or provide an HTTPS PDF URL");
      })
    ],
    validate,
    asyncHandler(async (req, res) => {
      const fileUrl = req.file
        ? await uploadBuffer(req.file, "pharma/downloads", "raw")
        : req.body.fileUrl;
      res.status(201).json(await Download.create({ ...req.body, fileUrl }));
    })
  );

router.put(
  "/downloads/:id",
  uploadLimiter,
  upload.single("file"),
  validateUploadedFiles,
  [
    id(),
    requiredText("label", 150),
    body("type").isIn(["catalogue", "pricelist", "profile"]).withMessage("Invalid download type"),
    optionalHttpsUrl("fileUrl"),
    body().custom((value, { req }) => {
      if (req.file || value.fileUrl) return true;
      throw new Error("Upload a PDF or provide an HTTPS PDF URL");
    })
  ],
  validate,
  asyncHandler(async (req, res) => {
    const fileUrl = req.file
      ? await uploadBuffer(req.file, "pharma/downloads", "raw")
      : req.body.fileUrl;
    res.json(
      await Download.findByIdAndUpdate(
        req.params.id,
        { ...req.body, fileUrl },
        { new: true, runValidators: true }
      )
    );
  })
);

router.delete(
  "/downloads/:id",
  id(),
  validate,
  asyncHandler(async (req, res) => {
    await Download.findByIdAndDelete(req.params.id);
    res.status(204).end();
  })
);

router
  .route("/jobs")
  .get(
    asyncHandler(async (req, res) => {
      const page = Math.max(1, parseInt(req.query.page) || 1);
      const limit = Math.min(100, parseInt(req.query.limit) || 20);
      const skip = (page - 1) * limit;
      const [jobs, total] = await Promise.all([
        Job.find().sort("-createdAt").skip(skip).limit(limit),
        Job.countDocuments()
      ]);
      res.json({ jobs, total, page, limit, totalPages: Math.ceil(total / limit) });
    })
  )
  .post(
    [
      requiredText("title", 150),
      requiredText("location", 150),
      requiredText("experience", 150),
      requiredText("description", 5000)
    ],
    validate,
    asyncHandler(async (req, res) => res.status(201).json(await Job.create(req.body)))
  );

router.put(
  "/jobs/:id",
  [
    id(),
    body("title")
      .optional({ values: "falsy" })
      .trim()
      .isLength({ max: 150 })
      .withMessage("title is too long"),
    body("location")
      .optional({ values: "falsy" })
      .trim()
      .isLength({ max: 150 })
      .withMessage("location is too long"),
    body("experience")
      .optional({ values: "falsy" })
      .trim()
      .isLength({ max: 150 })
      .withMessage("experience is too long"),
    body("description")
      .optional({ values: "falsy" })
      .trim()
      .isLength({ max: 5000 })
      .withMessage("description is too long"),
    body("isOpen").optional().isBoolean().withMessage("isOpen must be true or false"),
    body().custom((value) => {
      if (
        value.isOpen !== undefined ||
        ["title", "location", "experience", "description"].every(
          (field) => typeof value[field] === "string" && value[field].trim()
        )
      )
        return true;
      throw new Error("Provide isOpen or all job details");
    })
  ],
  validate,
  asyncHandler(async (req, res) => {
    res.json(
      await Job.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    );
  })
);

router.delete(
  "/jobs/:id",
  id(),
  validate,
  asyncHandler(async (req, res) => {
    const hasApplications = await Application.exists({ job: req.params.id });
    if (hasApplications)
      return res
        .status(400)
        .json({
          message: "This job has applications. Close it instead so records stay available."
        });
    await Job.findByIdAndDelete(req.params.id);
    res.status(204).end();
  })
);

router.get(
  "/applications",
  asyncHandler(async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, parseInt(req.query.limit) || 20);
    const skip = (page - 1) * limit;
    const [applications, total] = await Promise.all([
      Application.find().populate("job").sort("-appliedAt").skip(skip).limit(limit),
      Application.countDocuments()
    ]);
    res.json({ applications, total, page, limit, totalPages: Math.ceil(total / limit) });
  })
);

router.patch(
  "/applications/:id/status",
  [
    id(),
    body("status").isIn(["new", "reviewed", "closed"]).withMessage("Invalid application status")
  ],
  validate,
  asyncHandler(async (req, res) => {
    res.json(
      await Application.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true })
    );
  })
);

router.get(
  "/inquiries",
  asyncHandler(async (req, res) => {
    const filter = req.query.type ? { type: req.query.type } : {};
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, parseInt(req.query.limit) || 20);
    const skip = (page - 1) * limit;
    const [inquiries, total] = await Promise.all([
      ContactQuery.find(filter).sort("-createdAt").skip(skip).limit(limit),
      ContactQuery.countDocuments(filter)
    ]);
    res.json({ inquiries, total, page, limit, totalPages: Math.ceil(total / limit) });
  })
);

router.patch(
  "/inquiries/:id/status",
  [
    id(),
    body("status").isIn(["new", "followed_up", "closed"]).withMessage("Invalid inquiry status")
  ],
  validate,
  asyncHandler(async (req, res) => {
    res.json(
      await ContactQuery.findByIdAndUpdate(
        req.params.id,
        { status: req.body.status },
        { new: true }
      )
    );
  })
);

router.get(
  "/home-page",
  asyncHandler(async (req, res) => {
    res.json(
      (await HomePage.findOne().populate("featuredCategories")) || (await HomePage.create({}))
    );
  })
);

router.put(
  "/home-page",
  uploadLimiter,
  upload.single("heroImage"),
  validateUploadedFiles,
  [
    requiredText("heroHeading", 250),
    requiredText("heroSubtext", 1000),
    requiredText("companyIntro", 3000),
    optionalHttpsUrl("heroImageUrl"),
    body("featuredCategories")
      .optional()
      .isArray()
      .withMessage("featuredCategories must be an array")
  ],
  validate,
  asyncHandler(async (req, res) => {
    const heroImageUrl = req.file
      ? await uploadBuffer(req.file, "pharma/home")
      : req.body.heroImageUrl;
    const page = await HomePage.findOneAndUpdate(
      {},
      { ...req.body, heroImageUrl },
      { new: true, upsert: true, runValidators: true }
    );
    res.json(page);
  })
);

router
  .route("/about-sections")
  .get(
    asyncHandler(async (req, res) => {
      const page = Math.max(1, parseInt(req.query.page) || 1);
      const limit = Math.min(100, parseInt(req.query.limit) || 20);
      const skip = (page - 1) * limit;
      const [sections, total] = await Promise.all([
        AboutSection.find().sort("order").skip(skip).limit(limit),
        AboutSection.countDocuments()
      ]);
      res.json({ sections, total, page, limit, totalPages: Math.ceil(total / limit) });
    })
  )
  .post(
    uploadLimiter,
    upload.single("image"),
    validateUploadedFiles,
    [
      body("kind")
        .isIn(["story", "vision", "mission", "credibility", "director", "custom"])
        .withMessage("Invalid section type"),
      requiredText("heading", 250),
      requiredText("body", 5000),
      body("order").optional().isInt({ min: 0, max: 10000 }).withMessage("Invalid display order"),
      optionalHttpsUrl("imageUrl")
    ],
    validate,
    asyncHandler(async (req, res) => {
      const imageUrl = req.file ? await uploadBuffer(req.file, "pharma/about") : req.body.imageUrl;
      res.status(201).json(await AboutSection.create({ ...req.body, imageUrl }));
    })
  );

router.put(
  "/about-sections/:id",
  uploadLimiter,
  upload.single("image"),
  validateUploadedFiles,
  [
    id(),
    body("kind")
      .isIn(["story", "vision", "mission", "credibility", "director", "custom"])
      .withMessage("Invalid section type"),
    requiredText("heading", 250),
    requiredText("body", 5000),
    body("order").optional().isInt({ min: 0, max: 10000 }).withMessage("Invalid display order"),
    optionalHttpsUrl("imageUrl")
  ],
  validate,
  asyncHandler(async (req, res) => {
    const imageUrl = req.file ? await uploadBuffer(req.file, "pharma/about") : req.body.imageUrl;
    res.json(
      await AboutSection.findByIdAndUpdate(
        req.params.id,
        { ...req.body, imageUrl },
        { new: true, runValidators: true }
      )
    );
  })
);

router.delete(
  "/about-sections/:id",
  id(),
  validate,
  asyncHandler(async (req, res) => {
    await AboutSection.findByIdAndDelete(req.params.id);
    res.status(204).end();
  })
);

function journeyImageUrls(req, existing = {}) {
  const typedUrls = String(req.body.imageUrls || "")
    .split(/\r?\n/)
    .map((url) => url.trim())
    .filter(Boolean);
  const uploadedUrls = (req.files || []).map((file) => uploadBuffer(file, "pharma/journey"));
  return Promise.all(uploadedUrls).then((newUrls) => {
    const imageUrls = [...typedUrls, ...newUrls];
    if (!imageUrls.length && (existing.imageUrl || req.body.imageUrl))
      imageUrls.push(existing.imageUrl || req.body.imageUrl);
    return imageUrls;
  });
}

router
  .route("/journey")
  .get(
    asyncHandler(async (req, res) => {
      const page = Math.max(1, parseInt(req.query.page) || 1);
      const limit = Math.min(100, parseInt(req.query.limit) || 20);
      const skip = (page - 1) * limit;
      const [milestones, total] = await Promise.all([
        JourneyMilestone.find().sort({ date: 1, order: 1 }).skip(skip).limit(limit),
        JourneyMilestone.countDocuments()
      ]);
      res.json({ milestones, total, page, limit, totalPages: Math.ceil(total / limit) });
    })
  )
  .post(
    uploadLimiter,
    upload.array("images", 10),
    validateUploadedFiles,
    [
      body("date").isISO8601().toDate().withMessage("A valid date is required"),
      requiredText("title", 250),
      requiredText("description", 5000),
      body("order").optional().isInt({ min: 0, max: 10000 }).withMessage("Invalid display order"),
      imageUrlList
    ],
    validate,
    asyncHandler(async (req, res) => {
      const imageUrls = await journeyImageUrls(req);
      res
        .status(201)
        .json(
          await JourneyMilestone.create({ ...req.body, imageUrls, imageUrl: imageUrls[0] || "" })
        );
    })
  );

router
  .route("/journey/:id")
  .put(
    uploadLimiter,
    upload.array("images", 10),
    validateUploadedFiles,
    [
      id(),
      body("date").isISO8601().toDate().withMessage("A valid date is required"),
      requiredText("title", 250),
      requiredText("description", 5000),
      body("order").optional().isInt({ min: 0, max: 10000 }).withMessage("Invalid display order"),
      imageUrlList
    ],
    validate,
    asyncHandler(async (req, res) => {
      const existing = await JourneyMilestone.findById(req.params.id);
      const imageUrls = await journeyImageUrls(req, existing || {});
      res.json(
        await JourneyMilestone.findByIdAndUpdate(
          req.params.id,
          { ...req.body, imageUrls, imageUrl: imageUrls[0] || "" },
          { new: true, runValidators: true }
        )
      );
    })
  )
  .delete(
    id(),
    validate,
    asyncHandler(async (req, res) => {
      await JourneyMilestone.findByIdAndDelete(req.params.id);
      res.status(204).end();
    })
  );

router.get(
  "/page-content",
  asyncHandler(async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, parseInt(req.query.limit) || 20);
    const skip = (page - 1) * limit;
    const [contents, total] = await Promise.all([
      PageContent.find().sort("key").skip(skip).limit(limit),
      PageContent.countDocuments()
    ]);
    res.json({ contents, total, page, limit, totalPages: Math.ceil(total / limit) });
  })
);

router.put(
  "/page-content/:key",
  [
    param("key")
      .isIn([
        "site",
        "home",
        "about",
        "products",
        "brands",
        "journey",
        "downloads",
        "careers",
        "contact"
      ])
      .withMessage("Invalid page-content key"),
    body("content").isObject().withMessage("Content must be an object")
  ],
  validate,
  asyncHandler(async (req, res) => {
    res.json(
      await PageContent.findOneAndUpdate(
        { key: req.params.key },
        { key: req.params.key, content: req.body.content || {} },
        { new: true, upsert: true, runValidators: true }
      )
    );
  })
);

router.get(
  "/settings",
  asyncHandler(async (req, res) => {
    res.json((await Setting.findOne()) || (await Setting.create({})));
  })
);

router.put(
  "/settings",
  uploadLimiter,
  upload.fields([
    { name: "companyLogo", maxCount: 1 },
    { name: "favicon", maxCount: 1 }
  ]),
  validateUploadedFiles,
  [
    optionalHttpsUrl("companyLogoUrl"),
    optionalHttpsUrl("faviconUrl"),
    optionalHttpsUrl("googleMapsLink"),
    optionalHttpsUrl("facebook"),
    optionalHttpsUrl("instagram"),
    optionalHttpsUrl("linkedin"),
    body("email").optional({ values: "falsy" }).isEmail().withMessage("A valid email is required"),
    body("phone")
      .optional({ values: "falsy" })
      .matches(/^[0-9+()\-\s]{7,20}$/)
      .withMessage("A valid phone number is required"),
    body(["whatsappNumber", "address", "gstNumber", "drugLicenseNumber", "footerText"])
      .optional({ values: "falsy" })
      .trim()
      .isLength({ max: 1000 })
      .withMessage("Text is too long")
  ],
  validate,
  asyncHandler(async (req, res) => {
    const companyLogoUrl = req.files?.companyLogo?.[0]
      ? await uploadBuffer(req.files.companyLogo[0], "pharma/site")
      : req.body.companyLogoUrl;
    const faviconUrl = req.files?.favicon?.[0]
      ? await uploadBuffer(req.files.favicon[0], "pharma/site")
      : req.body.faviconUrl;
    res.json(
      await Setting.findOneAndUpdate(
        {},
        { ...req.body, companyLogoUrl, faviconUrl },
        { new: true, upsert: true, runValidators: true }
      )
    );
  })
);

export default router;
