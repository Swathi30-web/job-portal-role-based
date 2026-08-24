import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { Role } from "../types";

interface Props {
  allowedRole: Role;
}

function ProtectedRoute({
  allowedRole,
}: Props) {
  const { user, loading } = useAuth();

  // Wait until localStorage is checked
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-lg font-semibold text-gray-700">
          Loading...
        </div>
      </div>
    );
  }

  // Not logged in
  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  // Wrong role
  if (user.role !== allowedRole) {
    return (
      <Navigate
        to="/unauthorized"
        replace
      />
    );
  }

  // Correct user and role
  return <Outlet />;
}

export default ProtectedRoute;