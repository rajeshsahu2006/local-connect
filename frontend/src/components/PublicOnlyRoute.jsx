import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// For pages like Login and Register.
// If the user was already logged in when opening the page, send them to their dashboard.
// (We check only at page load, so the normal login flow can still show its success message.)
function PublicOnlyRoute({ children }) {
  const { user, isLoggedIn } = useAuth();
  const [wasLoggedInOnLoad] = useState(isLoggedIn);

  if (wasLoggedInOnLoad && isLoggedIn) {
    const dashboardPath =
      user?.role === "provider" ? "/provider-dashboard" : "/customer-dashboard";
    return <Navigate to={dashboardPath} replace />;
  }

  return children;
}

export default PublicOnlyRoute;