import { useEffect } from "react";
import { AnalyticsService } from "../services/analyticsServices";

const SESSION_FLAG = "visit_registered";

/**
 * Registra una visita al sitio una sola vez por sesión de navegador.
 * Se usa una sola vez, en el componente raíz (App.jsx).
 */
export const useVisitTracker = () => {
  useEffect(() => {
    const alreadyCounted = sessionStorage.getItem(SESSION_FLAG);
    if (!alreadyCounted) {
      AnalyticsService.registerVisit();
      sessionStorage.setItem(SESSION_FLAG, "true");
    }
  }, []);
};
