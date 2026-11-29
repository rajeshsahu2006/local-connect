import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Usage:
// <ProtectedRoute> ... any logged-in user ... </ProtectedRoute>
// <ProtectedRoute allowedRoles={["provider"]}> ... only providers ... </ProtectedRoute>
function ProtectedRoute({ children, allowedRoles }) {
  const { user, isLoggedIn } = useAuth();
  const location = useLocation();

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