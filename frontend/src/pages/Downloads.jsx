import { useEffect, useState } from "react";
import { Download, FileText } from "lucide-react";
import { api } from "../api/client";
import { usePageContent } from "../hooks/usePageContent";
const fallback = [
  { _id: "profile", label: "Company Profile", type: "profile" },
  { _id: "catalogue", label: "Product Catalogue", type: "catalogue" },
  { _id: "price", label: "Price List", type: "pricelist" }
];
export default function Downloads() {
  const [downloads, setDownloads] = useState(fallback);
  const [loaded, setLoaded] = useState(false);
  const copy = usePageContent("downloads");
  useEffect(() => {
    api
      .get("/public/downloads")
      .then(setDownloads)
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
        {loaded && !downloads.length ? (
          <p className="text-slate-600">No downloads are available yet.</p>
        ) : (
          <div className="grid gap-4">
            {downloads.map((item) => (
              <a
                key={item._id}
                href={item.fileUrl || "#"}
                onClick={(e) => !item.fileUrl && e.preventDefault()}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between gap-5 border border-[#dce9e5] bg-white p-6 transition hover:border-leaf hover:shadow-md"
              >
                <div className="flex items-center gap-5">
                  <span className="grid h-12 w-12 place-items-center bg-mint text-leaf">
                    <FileText />
                  </span>
                  <div>
                    <p className="font-bold text-ink">{item.label}</p>
                    <p className="mt-1 text-sm capitalize text-slate-500">PDF {item.type}</p>
                  </div>
                </div>
                <Download className="text-leaf transition group-hover:translate-y-1" />
              </a>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
