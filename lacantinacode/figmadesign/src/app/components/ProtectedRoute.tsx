import { Navigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { ReactNode } from "react";

interface ProtectedRouteProps {
  children: ReactNode;
  role?: "student" | "stall_owner" | "admin";
}

export function ProtectedRoute({ children, role }: ProtectedRouteProps) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (role && user?.role !== role) {
    if (role === "admin" && user?.role === "stall_owner") {
      return <Navigate to="/owner" replace />;
    }
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
