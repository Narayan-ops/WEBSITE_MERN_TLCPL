import { useEffect, useState } from "react";
import { Inbox, UserRoundCheck } from "lucide-react";
import { api } from "../../api/client";

export default function Dashboard() {
  const [data, setData] = useState({ todayInquiries: 0, pendingApplications: 0 });

  useEffect(() => {
    api
      .get("/admin/dashboard")
      .then(setData)
      .catch(() => {});
  }, []);

  return (
    <div>
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="card p-6">
          <Inbox className="text-leaf" />
          <p className="mt-4 text-4xl font-bold">{data.todayInquiries}</p>
          <p className="text-slate-600">Today's new inquiries</p>
        </div>
        <div className="card p-6">
          <UserRoundCheck className="text-leaf" />
          <p className="mt-4 text-4xl font-bold">{data.pendingApplications}</p>
          <p className="text-slate-600">Pending job applications</p>
        </div>
      </div>
    </div>
  );
}
