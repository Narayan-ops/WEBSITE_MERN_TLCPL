import mongoose from "mongoose";

const downloadSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    fileUrl: { type: String, required: true, trim: true },
    type: { type: String, enum: ["catalogue", "pricelist", "profile"], required: true },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export const Download = mongoose.model("Download", downloadSchema);
