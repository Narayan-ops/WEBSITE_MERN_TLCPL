import mongoose from "mongoose";

const settingSchema = new mongoose.Schema(
  {
    companyLogoUrl: String,
    faviconUrl: String,
    phone: String,
    whatsappNumber: String,
    email: String,
    address: String,
    googleMapsLink: String,
    facebook: String,
    instagram: String,
    linkedin: String,
    gstNumber: String,
    drugLicenseNumber: String,
    footerText: String
  },
  { timestamps: true }
);

export const Setting = mongoose.model("Setting", settingSchema);
