import { useEffect, useState } from "react";
import { Archive, Pencil, Plus, X } from "lucide-react";
import { api } from "../../api/client";

const blank = {
  brandName: "",
  genericName: "",
  composition: "",
  category: "",
  brand: "",
  dosageForm: "Tablet",
  packSize: "",
  description: "",
  imageUrl: "",
  visualAidPdfUrl: ""
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ categories: [], brands: [] });
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");

  const load = () => api.get("/admin/products").then((data) => setProducts(data.products));

  useEffect(() => {
    load();
    api
      .get("/admin/categories")
      .then((data) => setMeta((m) => ({ ...m, categories: data.categories })));
    api.get("/admin/brands").then((data) => setMeta((m) => ({ ...m, brands: data.brands })));
  }, []);

  async function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    Object.entries(form).forEach(([key, value]) => data.set(key, value));
    try {
      if (editing) await api.put(`/admin/products/${editing}`, data);
      else await api.post("/admin/products", data);
      setForm(blank);
      setEditing(null);
      event.currentTarget.reset();
      load();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function archive(id) {
    try {
      await api.patch(`/admin/products/${id}/archive`, {});
      load();
    } catch (error) {
      setMessage(error.message);
    }
  }

  function edit(item) {
    setEditing(item._id);
    setForm({
      brandName: item.brandName || "",
      genericName: item.genericName || "",
      composition: item.composition || "",
      category: item.category?._id || item.category || "",
      brand: item.brand?._id || item.brand || "",
      dosageForm: item.dosageForm || "Tablet",
      packSize: item.packSize || "",
      description: item.description || "",
      imageUrl: item.imageUrl || "",
      visualAidPdfUrl: item.visualAidPdfUrl || ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div>
      <h1 className="text-3xl font-bold">Products</h1>
      {message && (
        <p className="mt-5 border-l-2 border-leaf bg-mint p-3 text-sm font-semibold text-leaf">
          {message}
        </p>
      )}
      <form onSubmit={submit} className="card mt-6 grid gap-4 p-5 md:grid-cols-2">
        {["brandName", "genericName", "composition", "packSize", "imageUrl", "visualAidPdfUrl"].map(
          (key) => (
            <input
              key={key}
              className="field"
              placeholder={key}
              value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              required={["brandName", "genericName", "composition", "packSize"].includes(key)}
            />
          )
        )}
        <label className="field cursor-pointer">
          Image upload
          <input className="hidden" type="file" name="image" accept="image/*" />
        </label>
        <label className="field cursor-pointer">
          Visual Aid PDF upload
          <input className="hidden" type="file" name="visualAidPdf" accept="application/pdf" />
        </label>
        <select
          className="field"
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          required
        >
          <option value="">Category</option>
          {meta.categories.map((item) => (
            <option key={item._id} value={item._id}>
              {item.name}
            </option>
          ))}
        </select>
        <select
          className="field"
          value={form.brand}
          onChange={(e) => setForm({ ...form, brand: e.target.value })}
          required
        >
          <option value="">Brand</option>
          {meta.brands.map((item) => (
            <option key={item._id} value={item._id}>
              {item.name}
            </option>
          ))}
        </select>
        <select
          className="field"
          value={form.dosageForm}
          onChange={(e) => setForm({ ...form, dosageForm: e.target.value })}
        >
          {["Tablet", "Syrup", "Injection", "Sachet", "Ointment"].map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <textarea
          className="field md:col-span-2"
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          required
        />
        <div className="flex gap-3 md:col-span-2">
          <button className="btn-primary" type="submit">
            {editing ? <Pencil size={17} /> : <Plus size={17} />}{" "}
            {editing ? "Save product" : "Add product"}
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
      <div className="card mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="p-3">Brand Name</th>
              <th>Category</th>
              <th>Brand</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((item) => (
              <tr key={item._id} className="border-t border-slate-200">
                <td className="p-3 font-semibold">{item.brandName}</td>
                <td>{item.category?.name}</td>
                <td>{item.brand?.name}</td>
                <td>{item.isActive ? "Active" : "Archived"}</td>
                <td>
                  <div className="flex gap-2">
                    <button className="btn-secondary" onClick={() => edit(item)}>
                      <Pencil size={16} /> Edit
                    </button>
                    {item.isActive && (
                      <button className="btn-secondary" onClick={() => archive(item._id)}>
                        <Archive size={16} /> Archive
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
