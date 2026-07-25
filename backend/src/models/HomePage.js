import mongoose from "mongoose";

const homePageSchema = new mongoose.Schema(
  {
    heroHeading: { type: String, default: "Trusted Pharma Distribution Partner" },
    heroSubtext: {
      type: String,
      default:
        "Quality medicines, clear availability, and responsive support for doctors, chemists, and stockists."
    },
    heroImageUrl: { type: String },
    companyIntro: { type: String, default: "" },
    featuredCategories: [{ type: mongoose.Schema.Types.ObjectId, ref: "Category" }]
  },
  { timestamps: true }
);

export const HomePage = mongoose.model("HomePage", homePageSchema);
