import { useEffect, useState } from "react";
import { Link, NavLink, Outlet } from "react-router";
import { Menu, MessageCircle, Phone, X } from "lucide-react";
import { api } from "../api/client";
import { usePageContent } from "../hooks/usePageContent";
export default function AppLayout() {
  const [settings, setSettings] = useState({});
  const [open, setOpen] = useState(false);
  const site = usePageContent("site");
  const nav = [
    [site.navHome, "/"],
    [site.navAbout, "/about"],
    [site.navProducts, "/products"],
    [site.navBrands, "/brands"],
    [site.navJourney, "/journey"],
    [site.navDownloads, "/downloads"],
    [site.navCareers, "/careers"],
    [site.navContact, "/contact"]
  ];
  useEffect(() => {
    api
      .get("/public/bootstrap")
      .then((data) => setSettings(data.settings || {}))
      .catch(() => {});
  }, []);
  const whatsapp = settings.whatsappNumber || "";
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="container-shell flex h-[74px] items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
            <img
              src={settings.companyLogoUrl || "/tuntunji-life-care-mark.png"}
              className="h-11 w-11 object-contain"
              alt={`${site.companyName} logo`}
            />
            <span className="leading-tight">
              <span className="block text-base font-extrabold text-ink">{site.companyName}</span>
              <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-leaf">
                {site.headerTagline}
              </span>
            </span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {nav.map(([label, path]) => (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  `border-b-2 px-3 py-2 text-sm font-semibold ${isActive ? "border-leaf text-leaf" : "border-transparent text-slate-700 hover:border-[#b9d8cd] hover:text-leaf"}`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
          {whatsapp && (
            <a
              className="btn-primary hidden sm:inline-flex"
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={18} /> {site.whatsappLabel}
            </a>
          )}
          <button
            className="grid h-10 w-10 place-items-center border border-slate-200 text-ink md:hidden"
            aria-label="Toggle menu"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
        {open && (
          <nav className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
            {nav.map(([label, path]) => (
              <NavLink
                onClick={() => setOpen(false)}
                key={path}
                to={path}
                className={({ isActive }) =>
                  `block border-b border-slate-100 px-2 py-3 text-sm font-semibold ${isActive ? "text-leaf" : "text-ink"}`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>
      <main>
        <Outlet context={{ settings }} />
      </main>
      <footer className="mt-16 bg-ink py-12 text-white">
        <div className="container-shell grid gap-10 md:grid-cols-[1.3fr_0.8fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <img
                src={settings.companyLogoUrl || "/tuntunji-life-care-mark-transparent.png"}
                className="h-11 w-11 object-contain"
                alt=""
              />
              <p className="text-xl font-bold">{site.companyName}</p>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {settings.footerText ||
                "Lorem ipsum dolor sit amet, consectetur adipiscing elit. A dependable healthcare distribution partner."}
            </p>
          </div>
          <div className="text-sm text-slate-300">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[#e6bd6b]">
              {site.footerContactLabel}
            </p>
            <p>{settings.address || "Your office address"}</p>
            <p className="mt-2">{settings.email || "info@tuntunji.example"}</p>
            <p className="mt-2">{settings.phone || "+91 00000 00000"}</p>
          </div>
          <div className="text-sm text-slate-300">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[#e6bd6b]">
              {site.footerCredentialsLabel}
            </p>
            <p>GST: {settings.gstNumber || "Available on request"}</p>
            <p className="mt-2">
              Drug License: {settings.drugLicenseNumber || "Available on request"}
            </p>
          </div>
        </div>
      </footer>
      {whatsapp && (
        <a
          className="fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25d366] text-white shadow-lg transition hover:scale-105"
          href={`https://wa.me/${whatsapp}`}
          target="_blank"
          rel="noreferrer"
          aria-label="WhatsApp"
        >
          <MessageCircle />
        </a>
      )}
      {settings.phone && (
        <a
          className="fixed bottom-5 left-5 z-40 grid h-12 w-12 place-items-center rounded-full bg-white text-leaf shadow-lg transition hover:scale-105"
          href={`tel:${settings.phone}`}
          aria-label="Call"
        >
          <Phone />
        </a>
      )}
    </div>
  );
}
