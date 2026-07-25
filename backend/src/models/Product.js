import mongoose from "mongoose";
import { makeSlug } from "../utils/slug.js";

const productSchema = new mongoose.Schema(
  {
    brandName: { type: String, required: true, trim: true },
    genericName: { type: String, required: true, trim: true },
    composition: { type: String, required: true, trim: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    brand: { type: mongoose.Schema.Types.ObjectId, ref: "Brand", required: true },
    dosageForm: {
      type: String,
      enum: ["Tablet", "Syrup", "Injection", "Sachet", "Ointment"],
      required: true
    },
    packSize: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    imageUrl: { type: String, trim: true },
    visualAidPdfUrl: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
    slug: { type: String, unique: true }
  },
  { timestamps: true }
);

productSchema.pre("save", async function setSlug(next) {
  if (!this.slug || this.isModified("brandName")) {
    const newSlug = makeSlug(this.brandName);
    const existing = await this.constructor.findOne({ slug: newSlug, _id: { $ne: this._id } });
    if (existing) {
      const error = new Error("A product with this slug already exists");
      error.name = "ValidationError";
      return next(error);
    }
    this.slug = newSlug;
  }
  next();
});

export const Product = mongoose.model("Product", productSchema);
