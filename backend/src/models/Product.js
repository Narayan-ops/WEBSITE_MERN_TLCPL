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

productSchema.pre("save", function setSlug(next) {
  if (!this.slug || this.isModified("brandName")) this.slug = makeSlug(this.brandName);
  next();
});

export const Product = mongoose.model("Product", productSchema);
