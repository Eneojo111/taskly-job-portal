import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import authService from "../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() =>
    localStorage.getItem("taskly_token")
  );
  const [loading, setLoading] = useState(true);

  const saveSession = useCallback((authData) => {
    localStorage.setItem("taskly_token", authData.token);

    setToken(authData.token);
    setUser(authData.user);
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem("taskly_token");

    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      const savedToken = localStorage.getItem("taskly_token");

      if (!savedToken) {
        if (active) setLoading(false);
        return;
      }

      try {
        const response = await authService.getCurrentUser();

        if (active) {
          setUser(response.user);
          setToken(savedToken);
        }
      } catch (error) {
        localStorage.removeItem("taskly_token");

        if (active) {
          setUser(null);
          setToken(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  const register = async (userData) => {
    const response = await authService.register(userData);
    saveSession(response);
    return response;
  };

  const login = async (credentials) => {
    const response = await authService.login(credentials);
    saveSession(response);
    return response;
  };

  const logout = async () => {
    try {
      if (localStorage.getItem("taskly_token")) {
        await authService.logout();
      }
    } finally {
      clearSession();
    }
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(user && token),
    register,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }

  return context;
};
