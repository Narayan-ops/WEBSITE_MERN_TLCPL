import { ArrowUpRight, Package } from "lucide-react";
import { Link } from "react-router";

export default function ProductCard({ product }) {
  return (
    <Link
      to={`/products/${product.slug}`}
      className="group card block overflow-hidden transition duration-200 hover:-translate-y-1 hover:border-[#b8d9cd] hover:shadow-lg"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#e8f1ed]">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.brandName}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full place-items-center text-leaf">
            <Package size={42} />
          </div>
        )}
        <span className="absolute left-3 top-3 rounded bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-leaf">
          {product.dosageForm}
        </span>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-lg font-bold text-ink">{product.brandName}</p>
            <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-600">
              {product.composition}
            </p>
          </div>
          <ArrowUpRight
            className="shrink-0 text-leaf transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            size={19}
          />
        </div>
        <div className="mt-4 text-xs">
          <span className="rounded-sm bg-mint px-2 py-1 font-semibold text-leaf">
            {product.category?.name}
          </span>
        </div>
      </div>
    </Link>
  );
}
