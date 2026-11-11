import { createContext, useState, useEffect } from "react";
import api from "../api/axios";

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext();

const SESSION_MINUTES = 15; // ventana de sesión tras recargar

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  // Mientras averiguamos si hay sesión guardada, la app no debe
  // asumir "no autenticado" (causaría un parpadeo al login)
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem("auth_token");
      const loginTime = Number(localStorage.getItem("auth_time"));

      const expired =
        !loginTime || Date.now() - loginTime > SESSION_MINUTES * 60 * 1000;

      if (!token || expired) {
        localStorage.removeItem("auth_token");
        localStorage.removeItem("auth_time");
        setLoading(false);
        return;
      }

      try {
        const { data: profile } = await api.get("/me");
        setUser(profile); // sesión restaurada
      } catch {
        // token vencido o inválido: limpiamos
        localStorage.removeItem("auth_token");
        localStorage.removeItem("auth_time");
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  const login = async (email, password) => {
    try {
      const { data: session } = await api.post("/login", { email, password });
      localStorage.setItem("auth_token", session.access_token);
      localStorage.setItem("auth_time", String(Date.now()));

      const { data: profile } = await api.get("/me");
      setUser(profile);
      return { success: true, role: profile.role };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.detail ?? "Credenciales inválidas",
      };
    }
  };

  const logout = () => {
    // Revoca la sesión en el servidor; si falla, igual se limpia localmente.
    // El token se pasa explícito: el interceptor corre después de limpiar localStorage.
    const token = localStorage.getItem("auth_token");
    if (token) {
      api
        .post("/logout", null, { headers: { Authorization: `Bearer ${token}` } })
        .catch(() => {});
    }
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_time");
    setUser(null);
  };

  const isAuthenticated = user !== null;

  return (
    <AuthContext.Provider
      value={{ user, login, logout, isAuthenticated, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
};
