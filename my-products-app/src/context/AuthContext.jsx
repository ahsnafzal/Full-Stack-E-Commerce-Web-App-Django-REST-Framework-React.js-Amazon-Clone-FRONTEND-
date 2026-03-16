import { createContext, useContext, useState, useEffect } from "react";
import { loginUser, logoutUser, getCurrentUser, isAuthenticated } from "../api/auth";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On app load, restore user from localStorage if token exists
  useEffect(() => {
    if (isAuthenticated()) {
      setUser(getCurrentUser());
    }
    setLoading(false);
  }, []);

  const login = async (credentials) => {
    try {
      await loginUser(credentials);
      setUser(getCurrentUser());
      return { success: true };
    } catch (error) {
      const message =
        error.response?.data?.non_field_errors?.[0] ||
        "Invalid username or password.";
      return { success: false, message };
    }
  };

  const logout = () => {
    logoutUser();
    setUser(null);
  };

  const value = {
    user,
    loading,
    login,
    logout,
    isLoggedIn: !!user,
  };

  if (loading) return null;

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
};

export default AuthContext;
