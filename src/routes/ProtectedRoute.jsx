import { Navigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

/**
 * ProtectedRoute component to restrict access based on user roles
 * @param {Object} props - Component props
 * @param {string[]} [props.allowedRoles] - Roles permitidos (si se omite, basta estar autenticado)
 * @param {JSX.Element} props.children - Child components to render if authorized
 * @returns {JSX.Element} ProtectedRoute component
 */
export function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();

  // Aún restaurando la sesión guardada: no decidir todavía
  if (loading) return null; // o un spinner

  if (!user) {
    // No autenticado → al login
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Autenticado pero sin permiso → acceso denegado
    return <Navigate to="/unauthorized" replace />;
  }

  // Autorizado → renderizar el children
  return children;
}
