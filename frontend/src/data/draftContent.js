const images = {
  hero: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1800&q=85",
  laboratory:
    "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1100&q=80",
  packaging:
    "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=1100&q=80",
  director: "/rekha-director.jpg"
};

const categories = [
  ["Cardiology", "HeartPulse"],
  ["Gastroenterology", "ScanHeart"],
  ["Paediatrics", "Baby"],
  ["Dermatology", "Sparkles"],
  ["Anti-infectives", "ShieldCheck"],
  ["Nutraceuticals", "Leaf"]
].map(([name, icon], index) => ({ _id: `draft-category-${index}`, name, icon }));
const brands = ["Tuntunji Life Care Pvt. Ltd.", "Medivance", "Arvion", "Curevia", "Lifemark"].map(
  (name, index) => ({
    _id: `draft-brand-${index}`,
    name,
    slug: name.toLowerCase().replace(/\s/g, "-")
  })
);
const productDrafts = [
  [
    "Cefzox-200",
    "Cefpodoxime Proxetil",
    "Cefpodoxime 200mg",
    4,
    0,
    "Tablet",
    "10 x 10 Alu-Alu",
    "A carefully formulated anti-infective tablet designed for dependable daily practice."
  ],
  [
    "Pantovia-D",
    "Pantoprazole + Domperidone",
    "Pantoprazole 40mg + Domperidone 30mg",
    1,
    1,
    "Capsule",
    "10 x 10 Blister",
    "A gastro care combination for thoughtful, physician-led therapy."
  ],
  [
    "Calmion-M",
    "Methylcobalamin + Multivitamins",
    "Methylcobalamin 1500mcg + antioxidants",
    5,
    2,
    "Tablet",
    "10 x 10 Blister",
    "Nutritional support formulated for modern health needs."
  ],
  [
    "Dermawell",
    "Clobetasol + Salicylic Acid",
    "Clobetasol 0.05% + Salicylic Acid 3%",
    3,
    3,
    "Ointment",
    "20g Tube",
    "A targeted dermatology formulation in a convenient topical format."
  ],
  [
    "Zyrocef Dry",
    "Cefixime",
    "Cefixime 50mg / 5ml",
    2,
    0,
    "Syrup",
    "30ml Bottle",
    "A paediatric-friendly suspension presentation for clinical use."
  ],
  [
    "Cardiwell-AT",
    "Atenolol + Amlodipine",
    "Atenolol 50mg + Amlodipine 5mg",
    0,
    4,
    "Tablet",
    "10 x 10 Blister",
    "A balanced cardiovascular combination for regular therapy plans."
  ]
];
const photoIds = [
  "1584308666744-24d5c474f2ae",
  "1550572017-edd951aa571b",
  "1587854692152-cbe660dbde88",
  "1471864190281-a93a3070b6de",
  "1585435557343-3b092031a831",
  "1579154204601-01588f351e67"
];
const products = productDrafts.map((item, index) => ({
  _id: `draft-product-${index}`,
  brandName: item[0],
  genericName: item[1],
  composition: item[2],
  category: categories[item[3]],
  brand: brands[item[4]],
  dosageForm: item[5],
  packSize: item[6],
  description: item[7],
  slug: item[0]
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, ""),
  imageUrl: `https://images.unsplash.com/photo-${photoIds[index]}?auto=format&fit=crop&w=700&q=80`
}));
const aboutSections = [
  {
    _id: "story",
    heading: "A considered approach to better health",
    body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. We bring together quality-focused product selection, consistent availability and a responsive team so healthcare partners can work with confidence.",
    imageUrl: images.laboratory
  },
  {
    _id: "vision",
    heading: "Our vision",
    body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. To be a trusted healthcare partner, recognised for practical service, responsible business practices and meaningful relationships."
  },
  {
    _id: "mission",
    heading: "Our mission",
    body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. To make quality pharmaceutical products easier to access through clear communication, dependable distribution and continuous improvement."
  },
  {
    _id: "director",
    kind: "director",
    heading: "A message from the director",
    directorName: "Mr. [Director Name]",
    directorDesignation: "Founder & Director",
    body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Our commitment has always been simple: deal fairly, care about quality, and be present when our partners need us. We are building this business one trusted relationship at a time.",
    imageUrl: images.director
  }
];
const home = {
  heroHeading: "Healthcare distribution, handled with care.",
  heroSubtext:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. A dependable portfolio and responsive support for doctors, chemists and stockists.",
  heroImageUrl: images.hero,
  companyIntro:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. We connect quality pharmaceutical products with the people and businesses who need them, with clear communication at every step.",
  featuredCategoryIds: categories.slice(0, 4).map((category) => category._id)
};
const jobs = [
  {
    _id: "draft-job-1",
    title: "Medical Representative",
    location: "Lucknow",
    experience: "1-3 years",
    description:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Build thoughtful relationships with doctors, pharmacies and healthcare partners."
  },
  {
    _id: "draft-job-2",
    title: "Area Sales Manager",
    location: "Kanpur",
    experience: "3-5 years",
    description:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Lead field activity and help grow a credible local distribution network."
  }
];
const journey = [
  {
    _id: "journey-1",
    date: "2021-03-01",
    title: "The first step",
    description:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. A commitment to serve healthcare partners with care and clarity.",
    imageUrl:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1000&q=80",
    order: 1
  },
  {
    _id: "journey-2",
    date: "2022-09-01",
    title: "Growing our portfolio",
    description:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Building a more thoughtful range across key therapy areas.",
    imageUrl:
      "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=1000&q=80",
    order: 2
  },
  {
    _id: "journey-3",
    date: "2024-04-01",
    title: "Expanding trusted relationships",
    description:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Reaching more doctors, chemists and stockists with reliable support.",
    imageUrl:
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80",
    order: 3
  }
];

export const draftContent = {
  images,
  categories,
  brands,
  products,
  aboutSections,
  home,
  jobs,
  journey
};
