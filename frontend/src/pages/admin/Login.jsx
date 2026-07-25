import { useState } from "react";
import { useNavigate } from "react-router";
import { Eye, EyeOff } from "lucide-react";
import { api } from "../../api/client";

export default function Login() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      await api.post("/auth/login", Object.fromEntries(new FormData(event.currentTarget)));
      navigate("/admin");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-slate-100 p-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4 p-6">
        <h1 className="text-2xl font-bold">Admin Login</h1>
        <input className="field" name="email" type="email" placeholder="Email" required />
        <div className="relative">
          <input
            className="field pr-12"
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            required
          />
          <button
            className="absolute inset-y-0 right-0 px-3 text-slate-500 hover:text-ink"
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        <button className="btn-primary w-full" type="submit">
          Login
        </button>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </form>
    </div>
  );
}
