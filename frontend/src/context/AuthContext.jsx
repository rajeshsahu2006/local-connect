import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

// Reads saved login details from the browser (if the user logged in earlier)
const getSavedUser = () => {
  try {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  } catch (error) {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getSavedUser());
  const [token, setToken] = useState(localStorage.getItem("token"));
  // True while we ask the server whether the saved token is still valid
  const [checking, setChecking] = useState(Boolean(localStorage.getItem("token")));

  // Called after a successful login or registration
  const saveLogin = (userData, tokenValue) => {
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("token", tokenValue);
    setUser(userData);
    setToken(tokenValue);
  };

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    setToken(null);
  };

  // When the page opens, confirm with the server that the saved login is still valid
  useEffect(() => {
    const verifySavedLogin = async () => {
      if (!localStorage.getItem("token")) {
        setChecking(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");
        const freshUser = response.data.user;
        localStorage.setItem("user", JSON.stringify(freshUser));
        setUser(freshUser);
      } catch (error) {
        // Invalid or expired token: remove the saved login.
        // Any other error (for example the server is offline) keeps the user logged in.
        if (error.response && error.response.status === 401) {
          logout();
        }
      } finally {
        setChecking(false);
      }
    };

    verifySavedLogin();
  }, []);

  // api.js sends this event when any request is rejected because the token expired
  useEffect(() => {
    const handleTokenExpired = () => logout();
    window.addEventListener("auth-expired", handleTokenExpired);
    return () => window.removeEventListener("auth-expired", handleTokenExpired);
  }, []);

  const value = {
    user,
    token,
    isLoggedIn: Boolean(token),
    checking,
    saveLogin,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Shortcut so any component can write: const { user } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}