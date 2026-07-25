import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { api } from "../../api/client";

const blank = { title: "", location: "", experience: "", description: "" };

export default function AdminCareers() {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");
  const load = () => {
    api
      .get("/admin/jobs")
      .then((data) => setJobs(data.jobs))
      .catch((error) => setMessage(error.message));
    api
      .get("/admin/applications")
      .then((data) => setApplications(data.applications))
      .catch((error) => setMessage(error.message));
  };
  useEffect(() => {
    load();
  }, []);
  async function submit(event) {
    event.preventDefault();
    try {
      if (editing) await api.put(`/admin/jobs/${editing}`, form);
      else await api.post("/admin/jobs", form);
      setForm(blank);
      setEditing(null);
      setMessage("Job saved.");
      load();
    } catch (error) {
      setMessage(error.message);
    }
  }
  async function closeJob(id, isOpen) {
    try {
      await api.put(`/admin/jobs/${id}`, { isOpen: !isOpen });
      load();
    } catch (error) {
      setMessage(error.message);
    }
  }
  async function remove(job) {
    if (!window.confirm(`Delete “${job.title}”?`)) return;
    try {
      await api.delete(`/admin/jobs/${job._id}`);
      setMessage("Job deleted.");
      load();
    } catch (error) {
      setMessage(error.message);
    }
  }
  async function updateApplicationStatus(id, status) {
    try {
      await api.patch(`/admin/applications/${id}/status`, { status });
      load();
    } catch (error) {
      setMessage(error.message);
    }
  }
  return (
    <div>
      <h1 className="text-3xl font-bold">Careers</h1>
      {message && (
        <p className="mt-5 border-l-2 border-leaf bg-mint p-3 text-sm font-semibold text-leaf">
          {message}
        </p>
      )}
      <form onSubmit={submit} className="card mt-6 grid gap-4 p-5 md:grid-cols-3">
        {["title", "location", "experience"].map((key) => (
          <input
            key={key}
            className="field"
            placeholder={key}
            value={form[key]}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            required
          />
        ))}
        <textarea
          className="field md:col-span-3"
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          required
        />
        <div className="flex gap-3 md:col-span-3">
          <button className="btn-primary" type="submit">
            {editing ? <Pencil size={17} /> : <Plus size={17} />}{" "}
            {editing ? "Save job" : "Post job"}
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
      <section className="mt-8">
        <h2 className="text-xl font-bold">Positions</h2>
        <div className="mt-4 grid gap-3">
          {jobs.map((job) => (
            <div
              key={job._id}
              className="card flex flex-wrap items-center justify-between gap-4 p-4"
            >
              <span className="font-semibold">
                {job.title} · {job.location}
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  className="btn-secondary"
                  onClick={() => {
                    setEditing(job._id);
                    setForm({
                      title: job.title,
                      location: job.location,
                      experience: job.experience,
                      description: job.description
                    });
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                >
                  <Pencil size={16} /> Edit
                </button>
                <button className="btn-secondary" onClick={() => closeJob(job._id, job.isOpen)}>
                  {job.isOpen ? "Close" : "Reopen"}
                </button>
                <button
                  className="btn-secondary text-red-700 hover:border-red-300 hover:bg-red-50"
                  onClick={() => remove(job)}
                  aria-label="Delete job"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-8">
        <h2 className="text-xl font-bold">Applications</h2>
        <div className="card mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="p-3">Name</th>
                <th>Phone</th>
                <th>Job</th>
                <th>Status</th>
                <th>Resume</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((item) => (
                <tr key={item._id} className="border-t">
                  <td className="p-3">{item.name}</td>
                  <td>{item.phone}</td>
                  <td>{item.job?.title}</td>
                  <td>
                    <select
                      className="field"
                      value={item.status}
                      onChange={(event) => updateApplicationStatus(item._id, event.target.value)}
                    >
                      <option value="new">New</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="closed">Closed</option>
                    </select>
                  </td>
                  <td>
                    <a className="text-leaf" href={item.resumeUrl} target="_blank" rel="noreferrer">
                      Download
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
