import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import { ErrorAlert, Loader } from "./Feedback.jsx";

// Hides pages from the wrong users. The real security is in the API.
export default function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth();

  if (loading) return <Loader />;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) {
    return <ErrorAlert message="Access denied. This page is not available for your role." />;
  }
  return children;
}
