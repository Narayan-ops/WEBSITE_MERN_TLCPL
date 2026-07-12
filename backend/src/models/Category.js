import mongoose from "mongoose";
import { makeSlug } from "../utils/slug.js";

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    slug: { type: String, unique: true }
  },
  { timestamps: true }
);

categorySchema.pre("save", function setSlug(next) {
  if (!this.slug || this.isModified("name")) this.slug = makeSlug(this.name);
  next();
});

export const Category = mongoose.model("Category", categorySchema);
