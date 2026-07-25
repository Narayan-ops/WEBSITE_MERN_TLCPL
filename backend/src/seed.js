import "dotenv/config";
import bcrypt from "bcryptjs";
import { connectDb } from "./config/db.js";
import { User } from "./models/User.js";
import { Category } from "./models/Category.js";
import { Brand } from "./models/Brand.js";
import { Product } from "./models/Product.js";
import { HomePage } from "./models/HomePage.js";
import { AboutSection } from "./models/AboutSection.js";
import { Setting } from "./models/Setting.js";
import { JourneyMilestone } from "./models/JourneyMilestone.js";
import { makeSlug } from "./utils/slug.js";

await connectDb();

await User.updateOne(
  { email: process.env.ADMIN_EMAIL || "admin@example.com" },
  {
    $setOnInsert: {
      name: process.env.ADMIN_NAME || "Admin",
      email: process.env.ADMIN_EMAIL || "admin@example.com",
      passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD || "ChangeMe123!", 10),
      role: "admin",
      isActive: true
    }
  },
  { upsert: true }
);

const categoryNames = ["Cardiology", "Gastro", "Pediatric", "Dermatology", "Antibiotic"];
const categories = {};
for (const name of categoryNames) {
  categories[name] = await Category.findOneAndUpdate(
    { name },
    { $setOnInsert: { name, slug: makeSlug(name) } },
    { upsert: true, new: true }
  );
}

const brand = await Brand.findOneAndUpdate(
  { name: "Tuntunji Life Care Pvt. Ltd." },
  {
    $setOnInsert: {
      name: "Tuntunji Life Care Pvt. Ltd.",
      logoUrl: "",
      slug: makeSlug("Tuntunji Life Care Pvt. Ltd.")
    }
  },
  { upsert: true, new: true }
);

await Product.updateOne(
  { brandName: "Cefzox-200" },
  {
    $setOnInsert: {
      brandName: "Cefzox-200",
      slug: makeSlug("Cefzox-200"),
      genericName: "Cefpodoxime Proxetil",
      composition: "Cefpodoxime 200mg",
      category: categories.Antibiotic._id,
      brand: brand._id,
      dosageForm: "Tablet",
      packSize: "10x10 Alu-Alu",
      description: "A trusted antibiotic formulation for prescribed bacterial infection care.",
      isActive: true
    }
  },
  { upsert: true }
);

const sampleBrands = ["Apex Therapeutics", "Wellcare Formulations", "Nova Health Labs"];
const sampleBrandRecords = {};
for (const name of sampleBrands) {
  sampleBrandRecords[name] = await Brand.findOneAndUpdate(
    { name },
    { $setOnInsert: { name, logoUrl: "", slug: makeSlug(name) } },
    { upsert: true, new: true }
  );
}

const sampleProducts = [
  {
    brandName: "Sample Cardio Tablet",
    genericName: "Generic cardiovascular formulation",
    composition: "Sample composition",
    category: "Cardiology",
    brand: "Apex Therapeutics",
    dosageForm: "Tablet",
    packSize: "10 x 10",
    description: "Sample catalog entry for development testing."
  },
  {
    brandName: "Sample Gastro Syrup",
    genericName: "Generic gastrointestinal formulation",
    composition: "Sample composition",
    category: "Gastro",
    brand: "Wellcare Formulations",
    dosageForm: "Syrup",
    packSize: "100 ml",
    description: "Sample catalog entry for development testing."
  },
  {
    brandName: "Sample Pediatric Sachet",
    genericName: "Generic pediatric formulation",
    composition: "Sample composition",
    category: "Pediatric",
    brand: "Nova Health Labs",
    dosageForm: "Sachet",
    packSize: "20 sachets",
    description: "Sample catalog entry for development testing."
  },
  {
    brandName: "Sample Dermatology Ointment",
    genericName: "Generic topical formulation",
    composition: "Sample composition",
    category: "Dermatology",
    brand: "Wellcare Formulations",
    dosageForm: "Ointment",
    packSize: "20 g",
    description: "Sample catalog entry for development testing."
  }
];
for (const product of sampleProducts) {
  await Product.updateOne(
    { brandName: product.brandName },
    {
      $setOnInsert: {
        ...product,
        slug: makeSlug(product.brandName),
        category: categories[product.category]._id,
        brand: sampleBrandRecords[product.brand]._id,
        isActive: true
      }
    },
    { upsert: true }
  );
}

for (const category of await Category.find({ $or: [{ slug: null }, { slug: "" }] })) {
  category.slug = makeSlug(category.name);
  await category.save();
}
for (const savedBrand of await Brand.find({ $or: [{ slug: null }, { slug: "" }] })) {
  savedBrand.slug = makeSlug(savedBrand.name);
  await savedBrand.save();
}
for (const savedProduct of await Product.find({ $or: [{ slug: null }, { slug: "" }] })) {
  savedProduct.slug = makeSlug(savedProduct.brandName);
  await savedProduct.save();
}

await HomePage.updateOne(
  {},
  {
    $setOnInsert: {
      heroHeading: "Reliable pharma distribution for growing healthcare networks",
      heroSubtext:
        "Clear product information, responsive WhatsApp support, and a focused portfolio for doctors, chemists, and stockists.",
      companyIntro:
        "We support healthcare partners with quality medicines, transparent communication, and dependable distribution practices.",
      featuredCategories: Object.values(categories).map((item) => item._id)
    }
  },
  { upsert: true }
);

if ((await AboutSection.countDocuments()) === 0) {
  await AboutSection.insertMany([
    {
      kind: "story",
      heading: "Company Story",
      body: "Built to serve doctors, chemists, and stockists with dependable product availability and professional support.",
      order: 1
    },
    {
      kind: "vision",
      heading: "Vision",
      body: "To become a trusted distribution partner known for quality, consistency, and long-term relationships.",
      order: 2
    },
    {
      kind: "mission",
      heading: "Mission",
      body: "To make essential formulations accessible through ethical business practices and responsive service.",
      order: 3
    },
    {
      kind: "credibility",
      heading: "Drug License & GST",
      body: "Drug License and GST details are maintained transparently for business verification.",
      order: 4
    },
    {
      kind: "director",
      heading: "Message from the Director",
      body: "Our promise is simple: quality products, honest communication, and a practical commitment to every partner we serve.",
      directorName: "Mr. [Name]",
      directorDesignation: "Founder & Director",
      order: 5
    }
  ]);
}

if ((await JourneyMilestone.countDocuments()) === 0) {
  await JourneyMilestone.insertMany([
    {
      date: "2021-03-01",
      title: "The first step",
      description: "The beginning of our commitment to better serve healthcare partners.",
      imageUrl: "",
      order: 1
    },
    {
      date: "2022-09-01",
      title: "Growing our portfolio",
      description: "A wider range for the therapy areas our partners rely on.",
      imageUrl: "",
      order: 2
    }
  ]);
}

await Setting.updateOne(
  {},
  {
    $setOnInsert: {
      phone: "+91 00000 00000",
      whatsappNumber: "910000000000",
      email: "info@example.com",
      address: "Office address goes here",
      footerText: "Trusted pharma distribution partner.",
      gstNumber: "GST number",
      drugLicenseNumber: "Drug license number"
    }
  },
  { upsert: true }
);

console.log("Seed complete");
process.exit(0);
