import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { api } from "../api/client";
import ProductCard from "../components/ProductCard";
export default function BrandProducts() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    setData(null);
    api
      .get(`/public/brands/${slug}/products`)
      .then(setData)
      .catch((error) => {
        if (error.message === "Brand not found") setNotFound(true);
      })
      .finally(() => setLoading(false));
  }, [slug]);
  if (loading) return <div className="container-shell py-12">Loading brand...</div>;
  if (notFound || !data)
    return (
      <div className="container-shell py-12">
        <h1 className="text-3xl font-bold">Brand not found</h1>
        <p className="mt-3 text-slate-600">This brand is unavailable.</p>
      </div>
    );
  return (
    <>
      <section className="page-hero">
        <div className="container-shell">
          <p className="eyebrow">Registered brand</p>
          <h1>{data.brand.name}</h1>
          <p>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Explore the active range within
            this brand.
          </p>
        </div>
      </section>
      <div className="container-shell py-14">
        {data.products.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <p className="text-slate-600">There are no active products in this brand yet.</p>
        )}
      </div>
    </>
  );
}
