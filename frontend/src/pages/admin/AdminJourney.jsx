import { useEffect, useState } from "react";
import { ImagePlus, Pencil, Plus, Trash2, X } from "lucide-react";
import { api } from "../../api/client";

const blank = { date: "", title: "", description: "", imageUrls: "", order: 0 };
function urlsFor(item) {
  return item.imageUrls?.length ? item.imageUrls : item.imageUrl ? [item.imageUrl] : [];
}

export default function AdminJourney() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState("");
  const load = () => api.get("/admin/journey").then((data) => setItems(data.milestones));
  useEffect(() => {
    load();
  }, []);
  function change(key, value) {
    setForm({ ...form, [key]: value });
  }
  function startEdit(item) {
    setEditing(item._id);
    setForm({
      date: item.date?.slice(0, 10),
      title: item.title,
      description: item.description,
      imageUrls: urlsFor(item).join("\n"),
      order: item.order || 0
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function cancel() {
    setEditing(null);
    setForm(blank);
  }
  async function submit(event) {
    event.preventDefault();
    try {
      const data = new FormData(event.currentTarget);
      Object.entries(form).forEach(([key, value]) => data.set(key, value));
      if (editing) await api.put(`/admin/journey/${editing}`, data);
      else await api.post("/admin/journey", data);
      setNotice(editing ? "Journey event updated." : "Journey event added.");
      cancel();
      event.currentTarget.reset();
      load();
    } catch (error) {
      setNotice(error.message);
    }
  }
  async function remove(item) {
    if (!window.confirm(`Delete “${item.title}”?`)) return;
    await api.delete(`/admin/journey/${item._id}`);
    setNotice("Journey event deleted.");
    load();
  }
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Our Journey</h1>
          <p className="mt-2 text-slate-600">
            One event can have a full photo gallery. Add, remove or replace photos any time.
          </p>
        </div>
        <span className="rounded bg-mint px-3 py-2 text-sm font-semibold text-leaf">
          {items.length} events
        </span>
      </div>
      {notice && (
        <p className="mt-5 border-l-2 border-leaf bg-mint p-3 text-sm font-semibold text-leaf">
          {notice}
        </p>
      )}
      <form onSubmit={submit} className="card mt-6 grid gap-4 p-5 md:grid-cols-2">
        <div>
          <label className="label">Date</label>
          <input
            className="field mt-1"
            type="date"
            value={form.date}
            onChange={(e) => change("date", e.target.value)}
            required
          />
        </div>
        <div>
          <label className="label">Display order</label>
          <input
            className="field mt-1"
            type="number"
            value={form.order}
            onChange={(e) => change("order", e.target.value)}
          />
        </div>
        <div className="md:col-span-2">
          <label className="label">Event title</label>
          <input
            className="field mt-1"
            value={form.title}
            onChange={(e) => change("title", e.target.value)}
            required
          />
        </div>
        <div className="md:col-span-2">
          <label className="label">Description</label>
          <textarea
            className="field mt-1 min-h-28"
            value={form.description}
            onChange={(e) => change("description", e.target.value)}
            required
          />
        </div>
        <div className="md:col-span-2">
          <label className="label">Photo URLs</label>
          <textarea
            className="field mt-1 min-h-28"
            placeholder="One URL per line. Remove a line to remove that photo."
            value={form.imageUrls}
            onChange={(e) => change("imageUrls", e.target.value)}
          />
        </div>
        <label className="field cursor-pointer md:col-span-2">
          <ImagePlus size={17} /> Upload event photos (up to 10)
          <input className="hidden" type="file" name="images" accept="image/*" multiple />
        </label>
        <div className="flex flex-wrap gap-3 md:col-span-2">
          <button className="btn-primary" type="submit">
            {editing ? <Pencil size={17} /> : <Plus size={17} />}{" "}
            {editing ? "Save event" : "Add event"}
          </button>
          {editing && (
            <button className="btn-secondary" type="button" onClick={cancel}>
              <X size={17} /> Cancel
            </button>
          )}
        </div>
      </form>
      <div className="mt-7 grid gap-4">
        {items.map((item) => {
          const images = urlsFor(item);
          return (
            <article key={item._id} className="card grid gap-4 p-4 sm:grid-cols-[170px_1fr_auto]">
              <div className="grid aspect-[4/3] grid-cols-2 gap-1 overflow-hidden bg-mint">
                {images.slice(0, 4).map((url) => (
                  <img key={url} src={url} alt="" className="h-full w-full object-cover" />
                ))}
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-leaf">
                  {new Date(item.date).toLocaleDateString("en-IN", {
                    month: "short",
                    year: "numeric"
                  })}{" "}
                  · {images.length} photo{images.length === 1 ? "" : "s"}
                </p>
                <h2 className="mt-1 font-bold text-ink">{item.title}</h2>
                <p className="mt-2 text-sm text-slate-600">{item.description}</p>
              </div>
              <div className="flex gap-2">
                <button
                  className="btn-secondary h-10 w-10 px-0"
                  onClick={() => startEdit(item)}
                  aria-label="Edit journey event"
                >
                  <Pencil size={16} />
                </button>
                <button
                  className="btn-secondary h-10 w-10 px-0 text-red-700 hover:border-red-300 hover:bg-red-50"
                  onClick={() => remove(item)}
                  aria-label="Delete journey event"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
