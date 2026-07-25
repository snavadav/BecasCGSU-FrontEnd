import { useState, useEffect } from "react";
import { AnalyticsService } from "../services/analyticsServices";

/**
 * Obtiene el total de visitas registradas para mostrarlo en un StatCard.
 * Devuelve un string formateado (o null mientras carga / si falla).
 */
export const useTotalVisits = () => {
  const [totalVisits, setTotalVisits] = useState(null);

  useEffect(() => {
    let isMounted = true;

    AnalyticsService.getTotalVisits()
      .then((total) => {
        if (isMounted) setTotalVisits(total);
      })
      .catch((err) => {
        console.error("No se pudo obtener el total de visitas:", err);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return totalVisits;
};
