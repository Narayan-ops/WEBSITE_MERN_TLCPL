import { useOutletContext } from "react-router";
import { Building2, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import InquiryForm from "../components/InquiryForm";
import { usePageContent } from "../hooks/usePageContent";
export default function Contact() {
  const { settings } = useOutletContext();
  const whatsapp = settings.whatsappNumber || "910000000000";
  const copy = usePageContent("contact");
  return (
    <>
      <section className="page-hero">
        <div className="container-shell">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1>{copy.heading}</h1>
          <p>{copy.intro}</p>
        </div>
      </section>
      <div className="container-shell grid gap-10 py-14 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="eyebrow">{copy.directEyebrow}</p>
          <h2 className="section-title mt-3">{copy.directHeading}</h2>
          <div className="mt-8 space-y-5">
            {[
              [Phone, settings.phone || "+91 00000 00000"],
              [Mail, settings.email || "info@tuntunji.example"],
              [MapPin, settings.address || "Your office address, India"]
            ].map(([Icon, value]) => (
              <div key={value} className="flex gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center bg-mint text-leaf">
                  <Icon size={19} />
                </span>
                <p className="pt-2 text-sm leading-relaxed text-slate-700">{value}</p>
              </div>
            ))}
          </div>
          <a
            className="btn-primary mt-8"
            href={`https://wa.me/${whatsapp}`}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle size={18} /> WhatsApp us
          </a>
          {settings.googleMapsLink ? (
            <iframe
              className="mt-10 h-60 w-full border-0"
              src={settings.googleMapsLink}
              loading="lazy"
              title="Office map"
            />
          ) : (
            <div className="mt-10 grid h-56 place-items-center bg-[#e8f1ed] text-center text-sm text-slate-500">
              <Building2 className="mb-2 text-leaf" />
              <span>Office map will appear here</span>
            </div>
          )}
        </div>
        <div>
          <p className="eyebrow">{copy.formEyebrow}</p>
          <h2 className="section-title mt-3">{copy.formHeading}</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Choose the enquiry that fits you. Every message reaches one clear team inbox.
          </p>
          <InquiryForm />
        </div>
      </div>
    </>
  );
}
