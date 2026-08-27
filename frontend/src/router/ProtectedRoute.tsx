import { useEffect } from "react";
import { Navigate, Outlet, useNavigate } from "react-router-dom";
import { useAuth, hasPermission, isTokenValid } from "../contexts/AuthContext";

interface Props {
  resource?: string;
  action?: string;
  superadminOnly?: boolean;
  children?: React.ReactNode;
}

export default function ProtectedRoute({ resource, action, superadminOnly, children }: Props) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const valid = isTokenValid();

  // Imperative redirect when a 401 fires the auth:logout event — this is inside
  // <Routes> so useNavigate() is always functional here.
  useEffect(() => {
    const onAuthLogout = () => navigate("/login", { replace: true });
    window.addEventListener("auth:logout", onAuthLogout);
    return () => window.removeEventListener("auth:logout", onAuthLogout);
  }, [navigate]);

  // Clean up stale context state when token has been invalidated proactively.
  useEffect(() => {
    if (!valid && user) logout();
  }, [valid, user, logout]);

  if (!valid || !user) return <Navigate to="/login" replace />;
  if (superadminOnly && user.role !== "superadmin") return <Navigate to="/" replace />;
  if (resource && action && !hasPermission(user, resource, action)) return <Navigate to="/" replace />;

  return children ? <>{children}</> : <Outlet />;
}
