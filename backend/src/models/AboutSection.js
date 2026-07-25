import mongoose from "mongoose";

const aboutSectionSchema = new mongoose.Schema(
  {
    kind: {
      type: String,
      enum: ["story", "vision", "mission", "credibility", "director", "custom"],
      default: "custom"
    },
    heading: { type: String, required: true, trim: true },
    body: { type: String, required: true, trim: true },
    imageUrl: { type: String, trim: true },
    directorName: { type: String, trim: true },
    directorDesignation: { type: String, trim: true },
    order: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export const AboutSection = mongoose.model("AboutSection", aboutSectionSchema);
