import { createContext, useContext, useState } from "react";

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

  const value = {
    user,
    token,
    isLoggedIn: Boolean(token),
    saveLogin,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Shortcut so any component can write: const { user } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}