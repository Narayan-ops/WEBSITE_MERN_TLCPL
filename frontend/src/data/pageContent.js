export const pageContentDefaults = {
  site: {
    companyName: "Tuntunji Life Care Pvt. Ltd.",
    headerTagline: "Healthcare Distribution",
    navHome: "Home",
    navAbout: "About",
    navProducts: "Products",
    navBrands: "Brands",
    navJourney: "Our Journey",
    navDownloads: "Downloads",
    navCareers: "Careers",
    navContact: "Contact",
    whatsappLabel: "WhatsApp",
    footerCredentialsLabel: "Credentials",
    footerContactLabel: "Contact"
  },
  home: {
    heroEyebrow: "Your healthcare distribution partner",
    introEyebrow: "Who we are",
    introHeading: "A trusted name starts with the way you show up.",
    featuredEyebrow: "Featured portfolio",
    featuredHeading: "Purposeful products for everyday care.",
    trustEyebrow: "Why partners choose us",
    trustHeading: "Built for the people who keep care moving.",
    brandsHeading: "Registered brands"
  },
  about: {
    eyebrow: "About Tuntunji Life Care Pvt. Ltd.",
    heading: "Care is the standard we work to.",
    intro:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. We build confidence with our partners through reliable service and an unwavering focus on quality.",
    storyEyebrow: "Our story",
    badge: "Committed to better care"
  },
  products: {
    eyebrow: "Our portfolio",
    heading: "A clear portfolio for confident decisions.",
    intro:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Browse our active range by therapy area or registered brand."
  },
  brands: {
    eyebrow: "Registered brands",
    heading: "Distinct brands. One standard of care.",
    intro:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Explore the products associated with each registered brand."
  },
  journey: {
    eyebrow: "Our Journey",
    heading: "Moments that shaped Tuntunji Life Care Pvt. Ltd.",
    intro:
      "A visual record of the people, progress and partnerships behind our growing healthcare business."
  },
  downloads: {
    eyebrow: "Resources",
    heading: "Everything important, in one place.",
    intro:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Access our current company profile, portfolio and pricing documents."
  },
  careers: {
    eyebrow: "Careers",
    heading: "Do work that makes care more accessible.",
    intro:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. We are looking for sincere, capable people who value relationships and reliable work."
  },
  contact: {
    eyebrow: "Contact us",
    heading: "Let’s start a useful conversation.",
    intro:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Get in touch for products, distribution opportunities or doctor enquiries.",
    directEyebrow: "Reach us directly",
    directHeading: "We are here to help.",
    formEyebrow: "Inquiry form",
    formHeading: "Tell us how we can help."
  }
};

export const pageLabels = {
  site: "Site identity & navigation",
  home: "Home",
  about: "About",
  products: "Products",
  brands: "Brands",
  journey: "Our Journey",
  downloads: "Downloads",
  careers: "Careers",
  contact: "Contact"
};

export function mergePageContent(key, content) {
  return { ...pageContentDefaults[key], ...(content || {}) };
}
