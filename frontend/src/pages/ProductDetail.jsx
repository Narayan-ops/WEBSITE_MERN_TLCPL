import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { Download } from "lucide-react";
import { api } from "../api/client";

export default function ProductDetail() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    setProduct(null);
    api
      .get(`/public/products/${slug}`)
      .then(setProduct)
      .catch((error) => {
        if (error.status === 404) setNotFound(true);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="container-shell py-12">Loading product...</div>;
  if (notFound || !product)
    return (
      <div className="container-shell py-12">
        <h1 className="text-3xl font-bold">Product not found</h1>
        <p className="mt-3 text-slate-600">This product is unavailable or no longer active.</p>
      </div>
    );

  const facts = [
    ["Generic Name", product.genericName],
    ["Composition", product.composition],
    ["Dosage Form", product.dosageForm],
    ["Pack Size", product.packSize],
    ["Category", product.category?.name],
    ["Brand", product.brand?.name]
  ];

  return (
    <div className="container-shell grid gap-10 py-14 md:grid-cols-[0.9fr_1.1fr]">
      <div className="aspect-square overflow-hidden bg-[#e8f1ed]">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.brandName}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="grid h-full place-items-center text-slate-500">Product image</div>
        )}
      </div>
      <div>
        <p className="eyebrow">{product.category?.name}</p>
        <h1 className="mt-3 text-4xl font-bold">{product.brandName}</h1>
        <p className="mt-4 text-lg text-slate-700">{product.description}</p>
        <dl className="mt-8 grid gap-3 sm:grid-cols-2">
          {facts.map(([label, value]) => (
            <div key={label} className="border border-slate-200 bg-white p-4">
              <dt className="label">{label}</dt>
              <dd className="mt-1 font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        {product.visualAidPdfUrl && (
          <a
            href={product.visualAidPdfUrl}
            className="btn-primary mt-6"
            target="_blank"
            rel="noreferrer"
          >
            <Download size={18} /> Visual Aid PDF
          </a>
        )}
      </div>
    </div>
  );
}
