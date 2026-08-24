import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const candidateLinks = [
    { to: "/candidate", label: "Dashboard" },
    { to: "/candidate/jobs", label: "Jobs" },
    { to: "/candidate/saved-jobs", label: "Saved Jobs" },
    { to: "/candidate/applications", label: "Applications" },
    { to: "/candidate/profile", label: "Profile" },
  ];

  const hrLinks = [
    { to: "/hr", label: "Dashboard" },
    { to: "/hr/jobs", label: "Manage Jobs" },
    { to: "/hr/applicants", label: "Applicants" },
    { to: "/hr/recruitment", label: "Pipeline" },
  ];

  const links = user?.role === "hr" ? hrLinks : candidateLinks;
  const homeLink = user?.role === "hr" ? "/hr" : "/candidate";

  return (
    <nav className="bg-slate-900 text-white shadow">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-4">
        <Link to={homeLink} className="text-2xl font-bold tracking-tight">
          JobPortal
        </Link>

        {user && (
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <div className="flex flex-wrap items-center gap-4">
              {links.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="transition-colors hover:text-slate-300"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-3 border-l border-slate-700 pl-4">
              <span className="rounded-full bg-slate-800 px-3 py-1 font-medium text-slate-200">
                {user.name}
              </span>
              <button
                onClick={handleLogout}
                className="rounded bg-red-600 px-3 py-1.5 font-semibold transition-colors hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}