// src/services/analyticsService.js

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const AnalyticsService = {
  /**
   * Registra una visita al sitio. Llamar UNA vez por sesión (ver
   * hook/uso en App.jsx), no en cada render o clic.
   */
  async registerVisit() {
    try {
      await fetch(`${API_URL}/analytics/visit`, { method: "POST" });
    } catch (err) {
      // Si falla el conteo de visitas, no debe romper la app.
      console.error("No se pudo registrar la visita:", err);
    }
  },

  /**
   * Obtiene el total de visitas registradas.
   */
  async getTotalVisits() {
    const response = await fetch(`${API_URL}/analytics/visits`);
    if (!response.ok) {
      throw new Error("No se pudo obtener el total de visitas");
    }
    const data = await response.json();
    return data.total_visits;
  },
};
