import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { api } from "../../api/client";
const blank = { label: "", type: "catalogue", fileUrl: "" };
export default function AdminDownloads() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");
  const load = () =>
    api
      .get("/admin/downloads")
      .then((data) => setItems(data.downloads))
      .catch((error) => setMessage(error.message));
  useEffect(() => {
    load();
  }, []);
  async function submit(event) {
    event.preventDefault();
    try {
      const data = new FormData(event.currentTarget);
      Object.entries(form).forEach(([key, value]) => data.set(key, value));
      if (editing) await api.put(`/admin/downloads/${editing}`, data);
      else await api.post("/admin/downloads", data);
      setForm(blank);
      setEditing(null);
      event.currentTarget.reset();
      setMessage("Download saved.");
      load();
    } catch (error) {
      setMessage(error.message);
    }
  }
  async function remove(item) {
    if (!window.confirm(`Delete “${item.label}”?`)) return;
    try {
      await api.delete(`/admin/downloads/${item._id}`);
      setMessage("Download deleted.");
      load();
    } catch (error) {
      setMessage(error.message);
    }
  }
  return (
    <div>
      <h1 className="text-3xl font-bold">Downloads</h1>
      {message && (
        <p className="mt-5 border-l-2 border-leaf bg-mint p-3 text-sm font-semibold text-leaf">
          {message}
        </p>
      )}
      <form onSubmit={submit} className="card mt-6 grid gap-4 p-5 md:grid-cols-3">
        <input
          className="field"
          placeholder="Label"
          value={form.label}
          onChange={(e) => setForm({ ...form, label: e.target.value })}
          required
        />
        <select
          className="field"
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
        >
          <option value="catalogue">Catalogue</option>
          <option value="pricelist">Price List</option>
          <option value="profile">Profile</option>
        </select>
        <input
          className="field"
          placeholder="PDF URL"
          value={form.fileUrl}
          onChange={(e) => setForm({ ...form, fileUrl: e.target.value })}
        />
        <label className="field cursor-pointer md:col-span-3">
          Upload / replace PDF
          <input className="hidden" name="file" type="file" accept="application/pdf" />
        </label>
        <div className="flex gap-3 md:col-span-3">
          <button className="btn-primary" type="submit">
            {editing ? <Pencil size={17} /> : <Plus size={17} />} {editing ? "Save PDF" : "Add PDF"}
          </button>
          {editing && (
            <button
              className="btn-secondary"
              type="button"
              onClick={() => {
                setEditing(null);
                setForm(blank);
              }}
            >
              <X size={17} /> Cancel
            </button>
          )}
        </div>
      </form>
      <div className="card mt-6 divide-y divide-slate-200">
        {items.map((item) => (
          <div key={item._id} className="flex items-center justify-between gap-4 p-4">
            <a
              href={item.fileUrl}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-ink"
            >
              {item.label} <span className="text-sm font-normal text-slate-500">({item.type})</span>
            </a>
            <div className="flex gap-2">
              <button
                className="btn-secondary h-10 w-10 px-0"
                onClick={() => {
                  setEditing(item._id);
                  setForm({ label: item.label, type: item.type, fileUrl: item.fileUrl || "" });
                }}
                aria-label="Edit PDF"
              >
                <Pencil size={16} />
              </button>
              <button
                className="btn-secondary h-10 w-10 px-0 text-red-700 hover:border-red-300 hover:bg-red-50"
                onClick={() => remove(item)}
                aria-label="Delete PDF"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
