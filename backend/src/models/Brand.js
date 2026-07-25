import mongoose from "mongoose";
import { makeSlug } from "../utils/slug.js";

const brandSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    logoUrl: { type: String, trim: true },
    slug: { type: String, unique: true }
  },
  { timestamps: true }
);

brandSchema.pre("save", async function setSlug(next) {
  if (!this.slug || this.isModified("name")) {
    const newSlug = makeSlug(this.name);
    const existing = await this.constructor.findOne({ slug: newSlug, _id: { $ne: this._id } });
    if (existing) {
      const error = new Error("A brand with this slug already exists");
      error.name = "ValidationError";
      return next(error);
    }
    this.slug = newSlug;
  }
  next();
});

export const Brand = mongoose.model("Brand", brandSchema);
