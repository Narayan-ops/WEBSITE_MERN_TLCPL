import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    experience: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    isOpen: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export const Job = mongoose.model("Job", jobSchema);
