import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Loading from "./Loading";

// Usage:
// <ProtectedRoute> ... any logged-in user ... </ProtectedRoute>
// <ProtectedRoute allowedRoles={["provider"]}> ... only providers ... </ProtectedRoute>
function ProtectedRoute({ children, allowedRoles }) {
  const { user, isLoggedIn, checking } = useAuth();
  const location = useLocation();

  // Wait until the server has confirmed the saved login
  if (checking) {
    return <Loading fullPage text="Checking your login..." />;
  }

  // Not logged in: send to login page and remember where the user wanted to go
  if (!isLoggedIn) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Logged in but wrong role: send to home page
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedRoute;