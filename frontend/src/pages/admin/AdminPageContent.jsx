import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { api } from "../../api/client";
import { pageContentDefaults, pageLabels } from "../../data/pageContent";

export default function AdminPageContent() {
  const keys = Object.keys(pageContentDefaults);
  const [key, setKey] = useState("site");
  const [content, setContent] = useState(pageContentDefaults.site);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    api
      .get(`/admin/page-content`)
      .then((data) => {
        const found = data.contents.find((item) => item.key === key);
        setContent({ ...pageContentDefaults[key], ...(found?.content || {}) });
      })
      .catch(() => setContent(pageContentDefaults[key]));
  }, [key]);
  async function submit(event) {
    event.preventDefault();
    try {
      await api.put(`/admin/page-content/${key}`, { content });
      setNotice(`${pageLabels[key]} content saved.`);
    } catch (error) {
      setNotice(error.message);
    }
  }
  return (
    <div>
      <h1 className="text-3xl font-bold">Page Content</h1>
      <p className="mt-2 text-slate-600">
        Change every public heading, paragraph, label and call-to-action without editing code.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        {keys.map((item) => (
          <button
            key={item}
            className={item === key ? "btn-primary" : "btn-secondary"}
            onClick={() => setKey(item)}
          >
            {pageLabels[item]}
          </button>
        ))}
      </div>
      {notice && (
        <p className="mt-5 border-l-2 border-leaf bg-mint p-3 text-sm font-semibold text-leaf">
          {notice}
        </p>
      )}
      <form onSubmit={submit} className="card mt-6 grid gap-4 p-5">
        {Object.entries(content).map(([field, value]) => (
          <label key={field}>
            <span className="label">{field.replace(/([A-Z])/g, " $1")}</span>
            {String(value).length > 90 ? (
              <textarea
                className="field mt-1 min-h-28"
                value={value || ""}
                onChange={(e) => setContent({ ...content, [field]: e.target.value })}
              />
            ) : (
              <input
                className="field mt-1"
                value={value || ""}
                onChange={(e) => setContent({ ...content, [field]: e.target.value })}
              />
            )}
          </label>
        ))}
        <button className="btn-primary" type="submit">
          <Save size={17} /> Save {pageLabels[key]}
        </button>
      </form>
    </div>
  );
}
