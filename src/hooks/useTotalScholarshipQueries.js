import { useEffect, useState } from "react";
import { AnalyticsService } from "../services/analyticsServices";

/**
 * Obtiene el total real de consultas registradas sobre las becas.
 */
export const useTotalScholarshipQueries = () => {
  const [totalQueries, setTotalQueries] = useState(null);

  useEffect(() => {
    let isMounted = true;

    AnalyticsService.getTotalScholarshipQueries()
      .then((total) => {
        if (isMounted) setTotalQueries(total);
      })
      .catch((error) => {
        console.error(
          "No se pudo obtener el total de consultas de becas:",
          error,
        );
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return totalQueries;
};
