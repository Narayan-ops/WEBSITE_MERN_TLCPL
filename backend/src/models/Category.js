import mongoose from "mongoose";
import { makeSlug } from "../utils/slug.js";

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    slug: { type: String, unique: true }
  },
  { timestamps: true }
);

categorySchema.pre("save", async function setSlug(next) {
  if (!this.slug || this.isModified("name")) {
    const newSlug = makeSlug(this.name);
    const existing = await this.constructor.findOne({ slug: newSlug, _id: { $ne: this._id } });
    if (existing) {
      const error = new Error("A category with this slug already exists");
      error.name = "ValidationError";
      return next(error);
    }
    this.slug = newSlug;
  }
  next();
});

export const Category = mongoose.model("Category", categorySchema);
