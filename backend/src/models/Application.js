import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    resumeUrl: { type: String, required: true, trim: true },
    status: { type: String, enum: ["new", "reviewed", "closed"], default: "new" },
    appliedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

export const Application = mongoose.model("Application", applicationSchema);
