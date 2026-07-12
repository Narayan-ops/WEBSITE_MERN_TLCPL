import mongoose from "mongoose";

const pageContentSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true },
    content: { type: mongoose.Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

export const PageContent = mongoose.model("PageContent", pageContentSchema);
