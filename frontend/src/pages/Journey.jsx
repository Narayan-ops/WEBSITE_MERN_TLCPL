import { useEffect, useState } from "react";
import { CalendarDays, Image as ImageIcon } from "lucide-react";
import { api } from "../api/client";
import { draftContent } from "../data/draftContent";
import { usePageContent } from "../hooks/usePageContent";
function formatDate(value) {
  return new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(
    new Date(value)
  );
}
function year(value) {
  return new Date(value).getFullYear();
}
function imagesFor(item) {
  return item.imageUrls?.length ? item.imageUrls : item.imageUrl ? [item.imageUrl] : [];
}
export default function Journey() {
  const [items, setItems] = useState(draftContent.journey);
  const copy = usePageContent("journey");
  useEffect(() => {
    api
      .get("/public/journey")
      .then((data) => setItems(data.length ? data : draftContent.journey))
      .catch(() => {});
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
      <section className="overflow-hidden bg-[#f8faf8] py-14 md:py-20">
        <div className="container-shell">
          <div className="relative mx-auto max-w-6xl before:absolute before:bottom-0 before:left-[23px] before:top-0 before:w-px before:bg-[#cde1d8] md:before:left-1/2">
            {items.map((item, index) => {
              const images = imagesFor(item);
              return (
                <article
                  key={item._id}
                  className="relative grid grid-cols-[48px_1fr] gap-5 pb-12 last:pb-0 md:grid-cols-2 md:gap-16"
                >
                  <div
                    className={`order-2 md:order-none ${index % 2 ? "md:col-start-2" : "md:col-start-1"}`}
                  >
                    <div
                      className={`overflow-hidden border border-[#dce9e5] bg-white shadow-sm transition hover:shadow-md ${index % 2 ? "md:ml-8" : "md:mr-8"}`}
                    >
                      <div
                        className={`grid aspect-[16/9] overflow-hidden bg-[#e8f1ed] ${images.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}
                      >
                        {images.length ? (
                          images.slice(0, 4).map((url, imageIndex) => (
                            <div key={url} className="relative overflow-hidden">
                              {imageIndex === 3 && images.length > 4 && (
                                <span className="absolute inset-0 z-10 grid place-items-center bg-ink/70 text-lg font-bold text-white">
                                  +{images.length - 3}
                                </span>
                              )}
                              <img
                                src={url}
                                alt={`${item.title} photo ${imageIndex + 1}`}
                                className="h-full w-full object-cover transition duration-500 hover:scale-105"
                              />
                            </div>
                          ))
                        ) : (
                          <div className="grid h-full place-items-center text-leaf">
                            <ImageIcon />
                          </div>
                        )}
                      </div>
                      <div className="p-6">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-xs font-bold uppercase tracking-[0.14em] text-gold">
                            {formatDate(item.date)}
                          </p>
                          {images.length > 1 && (
                            <p className="text-xs font-semibold text-slate-500">
                              {images.length} photos
                            </p>
                          )}
                        </div>
                        <h2 className="mt-3 text-2xl font-bold text-ink">{item.title}</h2>
                        <p className="mt-3 leading-relaxed text-slate-600">{item.description}</p>
                      </div>
                    </div>
                  </div>
                  <div className="relative z-10 order-1 flex h-12 w-12 items-center justify-center self-start rounded-full border-4 border-[#f8faf8] bg-leaf text-white shadow-sm md:absolute md:left-1/2 md:top-8 md:-translate-x-1/2">
                    <CalendarDays size={18} />
                  </div>
                  <div
                    className={`absolute left-[66px] top-4 text-sm font-bold text-leaf md:top-10 ${index % 2 ? "md:left-[calc(50%-135px)] md:-translate-x-full" : "md:left-[calc(50%+135px)]"}`}
                  >
                    {year(item.date)}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
