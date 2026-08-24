import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState<"candidate" | "hr">(
    "candidate"
  );

  const [fullName, setFullName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");

    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!email.trim()) {
      setError("Please enter your email.");
      return;
    }

    if (password.trim().length < 6) {
      setError(
        "Password must be at least 6 characters."
      );
      return;
    }

    if (
      role === "hr" &&
      !company.trim()
    ) {
      setError("Please enter your company name.");
      return;
    }

    setLoading(true);

    try {
      const success = await register(
        fullName.trim(),
        email.trim(),
        password.trim(),
        role,
        role === "hr"
          ? company.trim()
          : undefined
      );

      if (!success) {
        setError(
          "Failed to create an account. Email might already be in use."
        );
        return;
      }

      if (role === "candidate") {
        navigate("/candidate");
      } else {
        navigate("/hr");
      }
    } catch (error) {
      console.error(
        "Registration error:",
        error
      );

      setError(
        "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">

        <h1 className="mb-1 text-3xl font-bold text-gray-900">
          Create your account
        </h1>

        <p className="mb-6 text-sm text-gray-500">
          Pick the account type that fits you.
        </p>

        {/* ROLE */}
        <div className="mb-6 flex rounded-full border border-gray-200 bg-gray-50 p-1">

          <button
            type="button"
            onClick={() => {
              setRole("candidate");
              setError("");
            }}
            className={`w-1/2 rounded-full py-2 text-sm font-semibold ${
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
            className={`w-1/2 rounded-full py-2 text-sm font-semibold ${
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

          {/* NAME */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Full name
            </label>

            <input
              type="text"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(e) =>
                setFullName(e.target.value)
              }
              className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-[#111c38]"
              required
            />
          </div>

          {/* COMPANY */}
          {role === "hr" && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Company
              </label>

              <input
                type="text"
                placeholder="Enter company name"
                value={company}
                onChange={(e) =>
                  setCompany(e.target.value)
                }
                className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-[#111c38]"
                required
              />
            </div>
          )}

          {/* EMAIL */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Email
            </label>

            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-[#111c38]"
              required
            />
          </div>

          {/* PASSWORD */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Password
            </label>

            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-[#111c38]"
              minLength={6}
              required
            />
          </div>

          {/* REGISTER */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#111c38] py-3 font-semibold text-white hover:bg-[#1b2a4e] disabled:bg-gray-400"
          >
            {loading
              ? "Creating account..."
              : "Create account"}
          </button>

        </form>

        {/* LOGIN */}
        <div className="mt-6 text-center text-sm text-gray-600">
          Already have an account?{" "}

          <Link
            to="/login"
            className="font-semibold text-teal-700 hover:underline"
          >
            Log in
          </Link>
        </div>

      </div>
    </div>
  );
}

export default Register;