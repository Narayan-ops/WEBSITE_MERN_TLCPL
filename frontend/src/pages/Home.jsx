import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  BadgeCheck,
  Baby,
  Building2,
  HeartPulse,
  Leaf,
  MessageCircle,
  ScanHeart,
  ShieldCheck,
  Sparkles
} from "lucide-react";
import { api } from "../api/client";
import ProductCard from "../components/ProductCard";
import { draftContent } from "../data/draftContent";
import { usePageContent } from "../hooks/usePageContent";

const icons = { HeartPulse, ScanHeart, Baby, Sparkles, ShieldCheck, Leaf };

export default function Home() {
  const [data, setData] = useState({
    home: draftContent.home,
    products: draftContent.products,
    brands: draftContent.brands,
    categories: draftContent.categories
  });
  const copy = usePageContent("home");
  useEffect(() => {
    api
      .get("/public/home")
      .then((result) =>
        setData({
          home: result.home || draftContent.home,
          products: result.products?.length ? result.products : draftContent.products,
          brands: result.brands?.length ? result.brands : draftContent.brands,
          categories: result.categories?.length ? result.categories : draftContent.categories
        })
      )
      .catch(() => {});
  }, []);
  const home = data.home || draftContent.home;
  return (
    <>
      <section className="overflow-hidden bg-[#edf5f1]">
        <div className="container-shell grid min-h-[590px] items-stretch gap-8 py-8 lg:grid-cols-[0.95fr_1.05fr] lg:py-10">
          <div className="flex flex-col justify-center py-8 lg:py-12">
            <p className="eyebrow">{copy.heroEyebrow}</p>
            <h1 className="mt-5 max-w-xl text-5xl font-bold leading-[1.08] text-ink md:text-6xl">
              {home.heroHeading}
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-600">
              {home.heroSubtext}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/products" className="btn-primary">
                Explore portfolio <ArrowRight size={18} />
              </Link>
              <Link to="/contact" className="btn-secondary">
                <MessageCircle size={18} /> Start an inquiry
              </Link>
            </div>
            <div className="mt-10 grid max-w-lg grid-cols-3 border-t border-[#ccdfd7] pt-6">
              <div>
                <p className="text-2xl font-bold text-leaf">30+</p>
                <p className="mt-1 text-xs text-slate-600">Portfolio products</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-leaf">6</p>
                <p className="mt-1 text-xs text-slate-600">Therapy areas</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-leaf">100%</p>
                <p className="mt-1 text-xs text-slate-600">Partner focus</p>
              </div>
            </div>
          </div>
          <div className="relative min-h-[380px] overflow-hidden rounded-sm bg-[#d6e6df]">
            <img
              src={home.heroImageUrl || draftContent.images.hero}
              className="absolute inset-0 h-full w-full object-cover"
              alt="Healthcare professional reviewing medicine"
            />
            <div className="absolute bottom-0 left-0 max-w-[330px] bg-leaf p-6 text-white md:p-8">
              <BadgeCheck size={29} className="text-[#f3cc78]" />
              <p className="mt-3 text-lg font-semibold leading-snug">
                Clear communication. Considered service. Reliable support.
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="container-shell grid gap-10 py-16 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="eyebrow">{copy.introEyebrow}</p>
          <h2 className="section-title mt-3">{copy.introHeading}</h2>
          <p className="mt-5 leading-relaxed text-slate-600">{home.companyIntro}</p>
          <Link
            to="/about"
            className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-leaf"
          >
            Learn about us <ArrowRight size={17} />
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.categories.map((category) => {
            const Icon = icons[category.icon] || Building2;
            return (
              <Link
                key={category._id}
                to={`/products?category=${category._id}`}
                className="group border border-[#dbe8e3] bg-white p-5 transition hover:-translate-y-1 hover:border-leaf hover:shadow-md"
              >
                <Icon className="text-leaf" size={25} />
                <p className="mt-7 font-bold text-ink">{category.name}</p>
                <ArrowRight
                  className="mt-3 text-gold transition group-hover:translate-x-1"
                  size={17}
                />
              </Link>
            );
          })}
        </div>
      </section>
      <section className="bg-white py-16">
        <div className="container-shell">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="eyebrow">{copy.featuredEyebrow}</p>
              <h2 className="section-title mt-3">{copy.featuredHeading}</h2>
            </div>
            <Link to="/products" className="btn-secondary">
              View all products <ArrowRight size={17} />
            </Link>
          </div>
          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.products.slice(0, 6).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </div>
      </section>
      <section className="container-shell py-16">
        <div className="grid gap-8 bg-ink px-7 py-9 text-white md:grid-cols-[0.75fr_1.25fr] md:px-12 md:py-12">
          <div>
            <p className="eyebrow">{copy.trustEyebrow}</p>
            <h2 className="mt-3 text-3xl font-bold leading-tight">{copy.trustHeading}</h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            {[
              ["Quality-led", "Thoughtful product choices"],
              ["Responsive", "Support when it matters"],
              ["Practical", "Clear, reliable service"]
            ].map(([title, text]) => (
              <div key={title} className="border-l border-[#3e6870] pl-4">
                <p className="font-bold text-[#f3cc78]">{title}</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="border-y border-[#dce9e5] bg-[#edf5f1] py-12">
        <div className="container-shell">
          <p className="text-center text-xs font-bold uppercase tracking-[0.15em] text-slate-500">
            {copy.brandsHeading}
          </p>
          <div className="mt-7 grid grid-cols-2 gap-px bg-[#d1e1da] sm:grid-cols-5">
            {data.brands.map((brand) => (
              <Link
                to={`/brands/${brand.slug}`}
                key={brand._id}
                className="grid h-24 place-items-center bg-[#edf5f1] px-3 text-center font-bold text-ink transition hover:bg-white hover:text-leaf"
              >
                {brand.logoUrl ? (
                  <img
                    src={brand.logoUrl}
                    alt={brand.name}
                    className="max-h-14 max-w-[120px] object-contain"
                  />
                ) : (
                  brand.name
                )}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
