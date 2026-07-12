import mongoose from "mongoose";

const contactQuerySchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["general", "distributor", "doctor"], required: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true },
    message: { type: String, trim: true },
    company: { type: String, trim: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    gst: { type: String, trim: true },
    hospital: { type: String, trim: true },
    interestedProduct: { type: String, trim: true },
    status: { type: String, enum: ["new", "followed_up", "closed"], default: "new" },
    createdAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

export const ContactQuery = mongoose.model("ContactQuery", contactQuerySchema);
