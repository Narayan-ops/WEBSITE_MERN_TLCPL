import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router";
import {
  Boxes,
  Briefcase,
  Download,
  FileText,
  History,
  Home,
  Inbox,
  LayoutDashboard,
  LogOut,
  Settings,
  Tags
} from "lucide-react";
import { api } from "../../api/client";

const links = [
  ["Dashboard", "/admin", LayoutDashboard],
  ["Products", "/admin/products", Boxes],
  ["Brands", "/admin/brands", Tags],
  ["Downloads", "/admin/downloads", Download],
  ["Careers", "/admin/careers", Briefcase],
  ["Inquiries", "/admin/inquiries", Inbox],
  ["Our Journey", "/admin/journey", History],
  ["Page Content", "/admin/content", FileText],
  ["Settings", "/admin/settings", Settings]
];

function AdminAuthGuard({ children }) {
  const navigate = useNavigate();
  const [authorised, setAuthorised] = useState(false);

  useEffect(() => {
    api
      .get("/auth/me")
      .then(() => setAuthorised(true))
      .catch(() => navigate("/admin/login", { replace: true }));
  }, [navigate]);

  if (!authorised)
    return (
      <div className="grid min-h-screen place-items-center bg-slate-100 text-slate-600">
        Checking your session…
      </div>
    );
  return children;
}

export default function AdminLayout() {
  const navigate = useNavigate();

  async function logout() {
    try {
      await api.post("/auth/logout", {});
    } finally {
      api.clearCsrfToken();
      navigate("/admin/login");
    }
  }

  return (
    <AdminAuthGuard>
      <div className="min-h-screen bg-slate-100">
        <aside className="fixed left-0 top-0 hidden h-full w-64 border-r border-slate-200 bg-white p-4 lg:block">
          <div className="mb-6 flex items-center gap-2 text-lg font-bold">
            <Home className="text-leaf" /> Admin
          </div>
          <nav className="space-y-1">
            {links.map(([label, path, Icon]) => (
              <NavLink
                key={path}
                to={path}
                end={path === "/admin"}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-semibold ${isActive ? "bg-mint text-leaf" : "text-slate-700 hover:bg-slate-100"}`
                }
              >
                <Icon size={18} /> {label}
              </NavLink>
            ))}
          </nav>
          <button onClick={logout} className="btn-secondary mt-8 w-full">
            <LogOut size={17} /> Logout
          </button>
        </aside>
        <main className="lg:ml-64">
          <div className="border-b border-slate-200 bg-white p-4 lg:hidden">
            <select
              className="field"
              onChange={(event) => navigate(event.target.value)}
              defaultValue="/admin"
            >
              {links.map(([label, path]) => (
                <option key={path} value={path}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="p-4 md:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </AdminAuthGuard>
  );
}
