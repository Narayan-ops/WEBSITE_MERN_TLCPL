import { useEffect, useState } from "react";
import { Award, Quote, ShieldCheck, Target } from "lucide-react";
import { api } from "../api/client";
import { draftContent } from "../data/draftContent";
import { usePageContent } from "../hooks/usePageContent";

export default function About() {
  const [sections, setSections] = useState(draftContent.aboutSections);
  const copy = usePageContent("about");
  useEffect(() => {
    api
      .get("/public/about")
      .then((result) => setSections(result.length ? result : draftContent.aboutSections))
      .catch(() => {});
  }, []);
  const directors = sections.filter((section) => section.kind === "director");
  const rest = sections.filter((section) => section.kind !== "director");
  return (
    <>
      <section className="page-hero">
        <div className="container-shell">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1>{copy.heading}</h1>
          <p>{copy.intro}</p>
        </div>
      </section>
      <section className="container-shell py-16">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="relative min-h-[340px] overflow-hidden bg-mint">
            <img
              className="absolute inset-0 h-full w-full object-cover"
              src={rest[0]?.imageUrl || draftContent.images.laboratory}
              alt="Laboratory professional"
            />
            <div className="absolute bottom-0 right-0 bg-white p-5">
              <Award className="text-gold" />
              <p className="mt-2 text-sm font-bold text-ink">{copy.badge}</p>
            </div>
          </div>
          <div>
            <p className="eyebrow">{copy.storyEyebrow}</p>
            <h2 className="section-title mt-3">{rest[0]?.heading}</h2>
            <p className="mt-5 leading-relaxed text-slate-600">{rest[0]?.body}</p>
            <div className="mt-9 grid gap-5 sm:grid-cols-2">
              {rest.slice(1).map((section, index) => {
                const Icon = index ? Target : ShieldCheck;
                return (
                  <div key={section._id} className="border-t-2 border-gold pt-4">
                    <Icon className="text-leaf" size={23} />
                    <h3 className="mt-4 text-lg font-bold">{section.heading}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{section.body}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
      {directors.length > 0 && (
        <section className="bg-ink py-16 text-white">
          <div className="container-shell">
            <div className="max-w-2xl">
              <p className="eyebrow">Leadership</p>
              <h2 className="mt-3 text-3xl font-bold">Meet the people guiding our journey.</h2>
            </div>
            <div className="mt-10 grid gap-8 md:grid-cols-2">
              {directors.map((director) => (
                <article
                  key={director._id}
                  className="grid gap-6 border-t border-[#3e6870] pt-6 sm:grid-cols-[180px_1fr]"
                >
                  <div className="aspect-[4/5] overflow-hidden bg-[#2f535c]">
                    <img
                      src={director.imageUrl || draftContent.images.director}
                      className="h-full w-full object-cover"
                      alt={director.directorName}
                    />
                  </div>
                  <div>
                    <Quote className="text-gold" size={30} />
                    <h3 className="mt-4 text-2xl font-bold">
                      {director.directorName || director.heading}
                    </h3>
                    <p className="mt-1 text-sm font-semibold text-[#f3cc78]">
                      {director.directorDesignation}
                    </p>
                    <p className="mt-4 whitespace-pre-line leading-relaxed text-slate-300">
                      {director.body}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
