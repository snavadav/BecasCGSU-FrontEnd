import { createContext, useState } from "react";
import api from "../api/axios";

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext();

/**
 * AuthProvider component to manage authentication state
 * @param {Object} props
 * @param {React.ReactNode} props.children - Child components
 * @returns {JSX.Element} AuthProvider component
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const login = async (email, password) => {
    try {
      // 1. Autenticamos contra la API real (Supabase Auth vía FastAPI)
      const { data: session } = await api.post("/login", { email, password });

      // 2. Guardamos el token; el interceptor de axios lo adjunta
      //    automáticamente a todas las peticiones siguientes
      localStorage.setItem("auth_token", session.access_token);

      // 3. Pedimos el perfil del usuario (incluye su rol real)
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
    localStorage.removeItem("auth_token");
    setUser(null);
  };

  const isAuthenticated = user !== null;

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};
