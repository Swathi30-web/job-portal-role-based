import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState<"candidate" | "hr">("candidate");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Helper for demo account quick-fill
  const fillDemo = (demoRole: "candidate" | "hr") => {
    setRole(demoRole);
    if (demoRole === "candidate") {
      setEmail("candidate@gmail.com");
      setPassword("123456");
    } else {
      setEmail("hr@gmail.com");
      setPassword("123456");
    }
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const success = await login(email.trim(), password.trim());

      if (!success) {
        setError("Invalid email or password");
        return;
      }

      const storedUser = localStorage.getItem("jobPortalUser");
      if (!storedUser) {
        setError("Login successful, but user data was not found.");
        return;
      }

      const loggedUser = JSON.parse(storedUser);

      // Optional check if selected role matches user's role
      if (loggedUser.role !== role) {
        setError(`This account is not registered as a ${role}.`);
        return;
      }

      if (loggedUser.role === "candidate") {
        navigate("/candidate");
        return;
      }

      if (loggedUser.role === "hr") {
        navigate("/hr");
        return;
      }

      setError("Invalid user role.");
    } catch (error) {
      console.error("Login error:", error);
      setError("Unable to connect to the server. Please make sure JSON Server is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">

        {/* Header */}
        <h1 className="mb-1 text-3xl font-bold text-gray-900">
          Welcome back
        </h1>
        <p className="mb-6 text-sm text-gray-500">
          Log in to continue to Pathway.
        </p>

        {/* Role Toggle Tabs */}
        <div className="mb-6 flex rounded-full border border-gray-200 bg-gray-50 p-1">
          <button
            type="button"
            onClick={() => setRole("candidate")}
            className={`w-1/2 rounded-full py-2 text-sm font-semibold transition-all ${
              role === "candidate"
                ? "bg-[#111c38] text-white shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Candidate
          </button>
          <button
            type="button"
            onClick={() => setRole("hr")}
            className={`w-1/2 rounded-full py-2 text-sm font-semibold transition-all ${
              role === "hr"
                ? "bg-[#111c38] text-white shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            HR
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 rounded-lg bg-red-100 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-[#111c38] focus:ring-2 focus:ring-[#111c38]/20"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-[#111c38] focus:ring-2 focus:ring-[#111c38]/20"
              required
            />
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#111c38] py-3 font-semibold text-white transition hover:bg-[#1b2a4e] disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            {loading ? "Logging in..." : "Log in"}
          </button>
        </form>

        {/* Demo Account Quick Links */}
        <div className="mt-4 text-center text-sm text-gray-600">
          <button
            type="button"
            onClick={() => fillDemo("candidate")}
            className="text-gray-600 hover:underline"
          >
            Use demo candidate
          </button>
          <span className="mx-2 text-gray-300">•</span>
          <button
            type="button"
            onClick={() => fillDemo("hr")}
            className="text-gray-600 hover:underline"
          >
            Use demo HR
          </button>
        </div>

        {/* Register Link */}
        <div className="mt-6 text-center text-sm text-gray-600">
          New here?{" "}
          <Link to="/register" className="font-semibold text-teal-700 hover:underline">
            Create an account
          </Link>
        </div>

      </div>
    </div>
  );
}

export default Login;