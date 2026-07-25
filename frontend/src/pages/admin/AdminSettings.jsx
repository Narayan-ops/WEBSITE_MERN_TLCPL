import { useEffect, useState } from "react";
import { Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { api } from "../../api/client";

const fields = [
  ["companyLogoUrl", "Company logo URL"],
  ["faviconUrl", "Favicon URL"],
  ["phone", "Phone"],
  ["whatsappNumber", "WhatsApp number"],
  ["email", "Email"],
  ["address", "Office address"],
  ["googleMapsLink", "Google Maps embed link"],
  ["facebook", "Facebook link"],
  ["instagram", "Instagram link"],
  ["linkedin", "LinkedIn link"],
  ["gstNumber", "GST number"],
  ["drugLicenseNumber", "Drug License number"],
  ["footerText", "Footer text"]
];
const blankSection = {
  kind: "custom",
  heading: "",
  body: "",
  imageUrl: "",
  order: 0,
  directorName: "",
  directorDesignation: ""
};

export default function AdminSettings() {
  const [form, setForm] = useState({});
  const [home, setHome] = useState({});
  const [sections, setSections] = useState([]);
  const [sectionForm, setSectionForm] = useState(blankSection);
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState("");
  const loadSections = () =>
    api.get("/admin/about-sections").then((data) => setSections(data.sections));
  useEffect(() => {
    api
      .get("/admin/settings")
      .then(setForm)
      .catch(() => {});
    api
      .get("/admin/home-page")
      .then(setHome)
      .catch(() => {});
    loadSections();
  }, []);
  async function saveSettings(event) {
    event.preventDefault();
    try {
      const data = new FormData(event.currentTarget);
      fields.forEach(([key]) => data.set(key, form[key] || ""));
      await api.put("/admin/settings", data);
      setNotice("Site details saved.");
    } catch (error) {
      setNotice(error.message);
    }
  }
  async function saveHome(event) {
    event.preventDefault();
    try {
      const data = new FormData(event.currentTarget);
      ["heroHeading", "heroSubtext", "heroImageUrl", "companyIntro"].forEach((key) =>
        data.set(key, home[key] || "")
      );
      await api.put("/admin/home-page", data);
      setNotice("Home page saved.");
    } catch (error) {
      setNotice(error.message);
    }
  }
  function editSection(item) {
    setEditing(item._id);
    setSectionForm({ ...blankSection, ...item });
  }
  function cancelSection() {
    setEditing(null);
    setSectionForm(blankSection);
  }
  async function saveSection(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    Object.entries(sectionForm).forEach(([key, value]) => data.set(key, value));
    if (editing) await api.put(`/admin/about-sections/${editing}`, data);
    else await api.post("/admin/about-sections", data);
    cancelSection();
    setNotice("About content saved.");
    loadSections();
  }
  async function deleteSection(item) {
    if (!window.confirm(`Delete “${item.heading}”?`)) return;
    await api.delete(`/admin/about-sections/${item._id}`);
    setNotice("About section deleted.");
    loadSections();
  }
  return (
    <div>
      <h1 className="text-3xl font-bold">Website Content</h1>
      <p className="mt-2 text-slate-600">
        Edit and replace website text, images, contact details and About-page content.
      </p>
      {notice && (
        <p className="mt-5 border-l-2 border-leaf bg-mint p-3 text-sm font-semibold text-leaf">
          {notice}
        </p>
      )}
      <form onSubmit={saveSettings} className="card mt-6 grid gap-4 p-5 md:grid-cols-2">
        <h2 className="text-xl font-bold md:col-span-2">Company & contact details</h2>
        {fields.map(([key, label]) => (
          <label key={key}>
            <span className="label">{label}</span>
            <input
              name={key}
              className="field mt-1"
              value={form[key] || ""}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            />
          </label>
        ))}
        <label className="field cursor-pointer">
          Upload company logo
          <input className="hidden" name="companyLogo" type="file" accept="image/*" />
        </label>
        <label className="field cursor-pointer">
          Upload favicon
          <input className="hidden" name="favicon" type="file" accept="image/*" />
        </label>
        <button className="btn-primary md:col-span-2" type="submit">
          <Save size={17} /> Save site details
        </button>
      </form>
      <form onSubmit={saveHome} className="card mt-6 grid gap-4 p-5">
        <h2 className="text-xl font-bold">Home page</h2>
        {[
          ["heroHeading", "Hero heading"],
          ["heroSubtext", "Hero subtext"],
          ["heroImageUrl", "Hero image URL"],
          ["companyIntro", "Company intro"]
        ].map(([key, label]) => (
          <label key={key}>
            <span className="label">{label}</span>
            {key === "companyIntro" ? (
              <textarea
                name={key}
                className="field mt-1 min-h-28"
                value={home[key] || ""}
                onChange={(e) => setHome({ ...home, [key]: e.target.value })}
              />
            ) : (
              <input
                name={key}
                className="field mt-1"
                value={home[key] || ""}
                onChange={(e) => setHome({ ...home, [key]: e.target.value })}
              />
            )}
          </label>
        ))}
        <label className="field cursor-pointer">
          Upload / replace hero image
          <input className="hidden" name="heroImage" type="file" accept="image/*" />
        </label>
        <button className="btn-primary" type="submit">
          <Save size={17} /> Save home page
        </button>
      </form>
      <section className="card mt-6 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">About page sections</h2>
            <p className="mt-1 text-sm text-slate-600">
              Add, edit, delete or replace every section and image.
            </p>
          </div>
          <button className="btn-secondary" type="button" onClick={cancelSection}>
            <Plus size={17} /> New section
          </button>
        </div>
        <form
          onSubmit={saveSection}
          className="mt-5 grid gap-4 border-t border-slate-200 pt-5 md:grid-cols-2"
        >
          <select
            name="kind"
            className="field"
            value={sectionForm.kind}
            onChange={(e) => setSectionForm({ ...sectionForm, kind: e.target.value })}
          >
            {["story", "vision", "mission", "credibility", "director", "custom"].map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <input
            name="order"
            className="field"
            type="number"
            placeholder="Display order"
            value={sectionForm.order}
            onChange={(e) => setSectionForm({ ...sectionForm, order: e.target.value })}
          />
          <input
            name="heading"
            className="field md:col-span-2"
            placeholder="Heading"
            value={sectionForm.heading}
            onChange={(e) => setSectionForm({ ...sectionForm, heading: e.target.value })}
            required
          />
          <textarea
            name="body"
            className="field min-h-28 md:col-span-2"
            placeholder="Body text"
            value={sectionForm.body}
            onChange={(e) => setSectionForm({ ...sectionForm, body: e.target.value })}
            required
          />
          <input
            name="imageUrl"
            className="field md:col-span-2"
            placeholder="Image URL (optional)"
            value={sectionForm.imageUrl}
            onChange={(e) => setSectionForm({ ...sectionForm, imageUrl: e.target.value })}
          />
          <label className="field cursor-pointer md:col-span-2">
            Upload / replace section image
            <input className="hidden" name="image" type="file" accept="image/*" />
          </label>
          {sectionForm.kind === "director" && (
            <>
              <input
                name="directorName"
                className="field"
                placeholder="Director name"
                value={sectionForm.directorName}
                onChange={(e) => setSectionForm({ ...sectionForm, directorName: e.target.value })}
              />
              <input
                name="directorDesignation"
                className="field"
                placeholder="Director designation"
                value={sectionForm.directorDesignation}
                onChange={(e) =>
                  setSectionForm({ ...sectionForm, directorDesignation: e.target.value })
                }
              />
            </>
          )}
          <div className="flex gap-3 md:col-span-2">
            <button className="btn-primary" type="submit">
              {editing ? <Pencil size={17} /> : <Save size={17} />}{" "}
              {editing ? "Save section" : "Add section"}
            </button>
            {editing && (
              <button className="btn-secondary" type="button" onClick={cancelSection}>
                <X size={17} /> Cancel
              </button>
            )}
          </div>
        </form>
        <div className="mt-6 divide-y divide-slate-200">
          {sections.map((item) => (
            <div key={item._id} className="flex items-center justify-between gap-4 py-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-leaf">
                  {item.kind} / order {item.order}
                </p>
                <p className="mt-1 font-semibold text-ink">{item.heading}</p>
              </div>
              <div className="flex gap-2">
                <button
                  className="btn-secondary h-10 w-10 px-0"
                  onClick={() => editSection(item)}
                  aria-label="Edit section"
                >
                  <Pencil size={16} />
                </button>
                <button
                  className="btn-secondary h-10 w-10 px-0 text-red-700 hover:border-red-300 hover:bg-red-50"
                  onClick={() => deleteSection(item)}
                  aria-label="Delete section"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
