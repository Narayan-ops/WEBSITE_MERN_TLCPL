import mongoose from "mongoose";

const journeyMilestoneSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    imageUrl: { type: String, trim: true },
    imageUrls: [{ type: String, trim: true }],
    order: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export const JourneyMilestone = mongoose.model("JourneyMilestone", journeyMilestoneSchema);
