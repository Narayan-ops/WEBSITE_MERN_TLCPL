import { useEffect, useState } from "react";
import { Filter, Search } from "lucide-react";
import { useSearchParams } from "react-router";
import { api } from "../api/client";
import ProductCard from "../components/ProductCard";
import { draftContent } from "../data/draftContent";
import { usePageContent } from "../hooks/usePageContent";

export default function Products() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState(draftContent.products);
  const [loaded, setLoaded] = useState(false);
  const [meta, setMeta] = useState({
    categories: draftContent.categories,
    brands: draftContent.brands
  });
  const [search, setSearch] = useState("");
  const copy = usePageContent("products");
  useEffect(() => {
    api
      .get("/public/bootstrap")
      .then((data) =>
        setMeta({
          categories: data.categories?.length ? data.categories : draftContent.categories,
          brands: data.brands?.length ? data.brands : draftContent.brands
        })
      )
      .catch(() => {});
  }, []);
  useEffect(() => {
    const query = params.toString();
    api
      .get(`/public/products${query ? `?${query}` : ""}`)
      .then((data) => setProducts(data.products))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, [params]);
  function updateFilter(key, value) {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    setParams(next);
  }
  const displayed = products.filter((item) =>
    `${item.brandName} ${item.composition}`.toLowerCase().includes(search.toLowerCase())
  );
  return (
    <>
      <section className="page-hero">
        <div className="container-shell">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1>{copy.heading}</h1>
          <p>{copy.intro}</p>
        </div>
      </section>
      <div className="container-shell py-12">
        <div className="grid gap-4 border border-[#dce9e5] bg-white p-4 md:grid-cols-[1fr_1fr_1fr]">
          <div className="relative">
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              className="field pl-9"
              placeholder="Search products"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <select
            className="field"
            value={params.get("category") || ""}
            onChange={(event) => updateFilter("category", event.target.value)}
          >
            <option value="">All therapy areas</option>
            {meta.categories.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name}
              </option>
            ))}
          </select>
          <select
            className="field"
            value={params.get("brand") || ""}
            onChange={(event) => updateFilter("brand", event.target.value)}
          >
            <option value="">All brands</option>
            {meta.brands.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-7 flex items-center gap-2 text-sm text-slate-500">
          <Filter size={16} />
          <span>{displayed.length} products available</span>
        </div>
        {loaded && !displayed.length ? (
          <p className="mt-5 text-slate-600">No products match your filters.</p>
        ) : (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {displayed.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
