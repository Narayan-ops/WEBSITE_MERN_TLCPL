import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import { api } from "../api/client";
import { draftContent } from "../data/draftContent";
import { usePageContent } from "../hooks/usePageContent";
export default function Brands() {
  const [brands, setBrands] = useState(draftContent.brands);
  const [loaded, setLoaded] = useState(false);
  const copy = usePageContent("brands");
  useEffect(() => {
    api
      .get("/public/brands")
      .then(setBrands)
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);
  return (
    <>
      <section className="page-hero">
        <div className="container-shell">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1>{copy.heading}</h1>
          <p>{copy.intro}</p>
        </div>
      </section>
      <div className="container-shell py-14">
        {loaded && !brands.length ? (
          <p className="text-slate-600">No brands are available yet.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {brands.map((brand) => (
              <Link
                to={`/brands/${brand.slug}`}
                key={brand._id}
                className="group relative flex min-h-48 flex-col justify-between overflow-hidden border border-[#dce9e5] bg-white p-7 transition hover:-translate-y-1 hover:border-leaf hover:shadow-lg"
              >
                <span className="absolute right-0 top-0 h-24 w-24 bg-[#edf5f1]" />
                <div className="relative text-2xl font-bold text-ink">
                  {brand.logoUrl ? (
                    <img
                      src={brand.logoUrl}
                      alt={brand.name}
                      className="max-h-16 max-w-[170px] object-contain"
                    />
                  ) : (
                    brand.name
                  )}
                </div>
                <div className="relative flex items-center justify-between text-sm font-bold text-leaf">
                  <span>View portfolio</span>
                  <ArrowUpRight className="transition group-hover:translate-x-1 group-hover:-translate-y-1" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
