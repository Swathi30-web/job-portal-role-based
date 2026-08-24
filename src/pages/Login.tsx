import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

function Login() {
  const { login } = useAuth();

  const navigate = useNavigate();

  const [role, setRole] =
    useState<"candidate" | "hr">("candidate");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const fillDemo = (
    demoRole: "candidate" | "hr"
  ) => {
    setRole(demoRole);
    setError("");

    if (demoRole === "candidate") {
      setEmail("candidate@gmail.com");
      setPassword("123456");
    } else {
      setEmail("hr@gmail.com");
      setPassword("123456");
    }
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");

    if (!email.trim() || !password.trim()) {
      setError(
        "Please enter email and password."
      );
      return;
    }

    setLoading(true);

    try {
      const success = await login(
        email.trim(),
        password.trim(),
        role
      );

      if (!success) {
        setError(
          role === "candidate"
            ? "Invalid candidate email or password."
            : "Invalid HR email or password."
        );

        return;
      }

      const storedUser =
        localStorage.getItem(
          "jobPortalUser"
        );

      if (!storedUser) {
        setError(
          "Login successful, but user data was not found."
        );

        return;
      }

      const loggedUser = JSON.parse(
        storedUser
      );

      if (
        loggedUser.role === "candidate"
      ) {
        navigate("/candidate");
      } else if (
        loggedUser.role === "hr"
      ) {
        navigate("/hr");
      } else {
        setError("Invalid user role.");
      }
    } catch (error) {
      console.error(
        "Login error:",
        error
      );

      setError(
        "Unable to connect to JSON Server."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">

        <h1 className="mb-1 text-3xl font-bold text-gray-900">
          Welcome back
        </h1>

        <p className="mb-6 text-sm text-gray-500">
          Log in to continue to Pathway.
        </p>

        {/* ROLE */}
        <div className="mb-6 flex rounded-full border bg-gray-50 p-1">

          <button
            type="button"
            onClick={() => {
              setRole("candidate");
              setError("");
            }}
            className={`w-1/2 rounded-full py-2 font-semibold ${
              role === "candidate"
                ? "bg-[#111c38] text-white"
                : "text-gray-600"
            }`}
          >
            Candidate
          </button>

          <button
            type="button"
            onClick={() => {
              setRole("hr");
              setError("");
            }}
            className={`w-1/2 rounded-full py-2 font-semibold ${
              role === "hr"
                ? "bg-[#111c38] text-white"
                : "text-gray-600"
            }`}
          >
            HR
          </button>

        </div>

        {/* ERROR */}
        {error && (
          <div className="mb-4 rounded-lg bg-red-100 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >

          <div>
            <label className="mb-1 block text-sm font-medium">
              Email
            </label>

            <input
              type="email"
              value={email}
              placeholder="you@example.com"
              onChange={(e) =>
                setEmail(e.target.value)
              }
              className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-[#111c38]"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Password
            </label>

            <input
              type="password"
              value={password}
              placeholder="••••••••"
              onChange={(e) =>
                setPassword(e.target.value)
              }
              className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-[#111c38]"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#111c38] py-3 font-semibold text-white hover:bg-[#1b2a4e] disabled:bg-gray-400"
          >
            {loading
              ? "Logging in..."
              : "Log in"}
          </button>

        </form>

        <div className="mt-4 text-center text-sm">

          <button
            type="button"
            onClick={() =>
              fillDemo("candidate")
            }
            className="hover:underline"
          >
            Use demo candidate
          </button>

          <span className="mx-2">
            •
          </span>

          <button
            type="button"
            onClick={() =>
              fillDemo("hr")
            }
            className="hover:underline"
          >
            Use demo HR
          </button>

        </div>

        <div className="mt-6 text-center text-sm text-gray-600">
          New here?{" "}

          <Link
            to="/register"
            className="font-semibold text-teal-700 hover:underline"
          >
            Create an account
          </Link>
        </div>

      </div>
    </div>
  );
}

export default Login;