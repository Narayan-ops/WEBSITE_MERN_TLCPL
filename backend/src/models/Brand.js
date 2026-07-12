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

brandSchema.pre("save", function setSlug(next) {
  if (!this.slug || this.isModified("name")) this.slug = makeSlug(this.name);
  next();
});

export const Brand = mongoose.model("Brand", brandSchema);
