import { useEffect, useState } from "react";
import { api } from "../../api/client";

export default function AdminInquiries() {
  const [items, setItems] = useState([]);
  const [type, setType] = useState("");

  const load = () =>
    api
      .get(`/admin/inquiries${type ? `?type=${type}` : ""}`)
      .then((data) => setItems(data.inquiries));
  useEffect(() => {
    load();
  }, [type]);

  async function updateStatus(id, status) {
    await api.patch(`/admin/inquiries/${id}/status`, { status });
    load();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Inquiries</h1>
        <select className="field max-w-xs" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">All types</option>
          <option value="general">General</option>
          <option value="distributor">Distributor</option>
          <option value="doctor">Doctor</option>
        </select>
      </div>
      <div className="card mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="p-3">Date</th>
              <th>Name</th>
              <th>Type</th>
              <th>Phone</th>
              <th>Status</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item._id} className="border-t align-top">
                <td className="p-3">{new Date(item.createdAt).toLocaleDateString()}</td>
                <td className="font-semibold">{item.name}</td>
                <td className="capitalize">{item.type}</td>
                <td>{item.phone}</td>
                <td>
                  <select
                    className="field min-w-36"
                    value={item.status}
                    onChange={(e) => updateStatus(item._id, e.target.value)}
                  >
                    <option value="new">New</option>
                    <option value="followed_up">Followed Up</option>
                    <option value="closed">Closed</option>
                  </select>
                </td>
                <td className="max-w-sm text-slate-600">
                  {item.company || item.hospital || item.email}
                  <br />
                  {item.message}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
