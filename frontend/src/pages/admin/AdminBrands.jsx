import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { api } from "../../api/client";

const emptyBrand = { name: "", logoUrl: "" };
export default function AdminBrands() {
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brand, setBrand] = useState(emptyBrand);
  const [categoryName, setCategoryName] = useState("");
  const [editingBrand, setEditingBrand] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);
  const [message, setMessage] = useState("");
  const load = () => {
    api.get("/admin/brands").then((data) => setBrands(data.brands));
    api.get("/admin/categories").then((data) => setCategories(data.categories));
  };
  useEffect(() => {
    load();
  }, []);
  async function saveBrand(event) {
    event.preventDefault();
    try {
      const data = new FormData(event.currentTarget);
      data.set("name", brand.name);
      data.set("logoUrl", brand.logoUrl);
      if (editingBrand) await api.put(`/admin/brands/${editingBrand}`, data);
      else await api.post("/admin/brands", data);
      setBrand(emptyBrand);
      setEditingBrand(null);
      event.currentTarget.reset();
      setMessage("Brand saved.");
      load();
    } catch (error) {
      setMessage(error.message);
    }
  }
  async function saveCategory(event) {
    event.preventDefault();
    try {
      if (editingCategory)
        await api.put(`/admin/categories/${editingCategory}`, { name: categoryName });
      else await api.post("/admin/categories", { name: categoryName });
      setCategoryName("");
      setEditingCategory(null);
      setMessage("Therapy area saved. It will appear on the home page automatically.");
      load();
    } catch (error) {
      setMessage(error.message);
    }
  }
  async function remove(type, item) {
    if (!window.confirm(`Delete “${item.name}”?`)) return;
    try {
      await api.delete(`/admin/${type}/${item._id}`);
      setMessage("Item deleted.");
      load();
    } catch (error) {
      setMessage(error.message);
    }
  }
  return (
    <div>
      <h1 className="text-3xl font-bold">Brands & Therapy Areas</h1>
      <p className="mt-2 text-slate-600">
        Add, rename or remove therapy areas. Home and Products update automatically.
      </p>
      {message && (
        <p className="mt-5 border-l-2 border-leaf bg-mint p-3 text-sm font-semibold text-leaf">
          {message}
        </p>
      )}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <form onSubmit={saveBrand} className="card space-y-4 p-5">
          <h2 className="text-xl font-bold">{editingBrand ? "Edit Brand" : "Add Brand"}</h2>
          <input
            className="field"
            placeholder="Brand name"
            value={brand.name}
            onChange={(e) => setBrand({ ...brand, name: e.target.value })}
            required
          />
          <input
            className="field"
            placeholder="Logo URL"
            value={brand.logoUrl}
            onChange={(e) => setBrand({ ...brand, logoUrl: e.target.value })}
          />
          <label className="field cursor-pointer">
            Upload / replace logo
            <input className="hidden" type="file" name="logo" accept="image/*" />
          </label>
          <div className="flex gap-3">
            <button className="btn-primary" type="submit">
              {editingBrand ? <Pencil size={17} /> : <Plus size={17} />}{" "}
              {editingBrand ? "Save brand" : "Add brand"}
            </button>
            {editingBrand && (
              <button
                className="btn-secondary"
                type="button"
                onClick={() => {
                  setEditingBrand(null);
                  setBrand(emptyBrand);
                }}
              >
                <X size={17} /> Cancel
              </button>
            )}
          </div>
        </form>
        <form onSubmit={saveCategory} className="card space-y-4 p-5">
          <h2 className="text-xl font-bold">
            {editingCategory ? "Rename Therapy Area" : "Add Therapy Area"}
          </h2>
          <input
            className="field"
            placeholder="Therapy area name"
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
            required
          />
          <div className="flex gap-3">
            <button className="btn-primary" type="submit">
              {editingCategory ? <Pencil size={17} /> : <Plus size={17} />}{" "}
              {editingCategory ? "Save therapy area" : "Add therapy area"}
            </button>
            {editingCategory && (
              <button
                className="btn-secondary"
                type="button"
                onClick={() => {
                  setEditingCategory(null);
                  setCategoryName("");
                }}
              >
                <X size={17} /> Cancel
              </button>
            )}
          </div>
        </form>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ItemList
          title="Brands"
          items={brands}
          onEdit={(item) => {
            setEditingBrand(item._id);
            setBrand({ name: item.name, logoUrl: item.logoUrl || "" });
          }}
          onDelete={(item) => remove("brands", item)}
        />
        <ItemList
          title="Therapy Areas"
          items={categories}
          onEdit={(item) => {
            setEditingCategory(item._id);
            setCategoryName(item.name);
          }}
          onDelete={(item) => remove("categories", item)}
        />
      </div>
    </div>
  );
}
function ItemList({ title, items, onEdit, onDelete }) {
  return (
    <div className="card p-5">
      <h2 className="text-xl font-bold">{title}</h2>
      <div className="mt-4 space-y-2">
        {items.map((item) => (
          <div
            key={item._id}
            className="flex items-center justify-between gap-3 rounded border border-slate-200 p-3"
          >
            <span className="font-medium">{item.name}</span>
            <div className="flex gap-2">
              <button
                className="btn-secondary h-9 w-9 px-0"
                onClick={() => onEdit(item)}
                aria-label={`Edit ${item.name}`}
              >
                <Pencil size={15} />
              </button>
              <button
                className="btn-secondary h-9 w-9 px-0 text-red-700 hover:border-red-300 hover:bg-red-50"
                onClick={() => onDelete(item)}
                aria-label={`Delete ${item.name}`}
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
