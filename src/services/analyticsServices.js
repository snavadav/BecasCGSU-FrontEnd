const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000";

async function parseResponse(response, defaultMessage) {
  let data = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(
      data?.detail ||
        data?.message ||
        defaultMessage
    );
  }

  return data;
}

export const AnalyticsService = {
  /**
   * Registra una visita al portal.
   */
  async registerVisit() {
    try {
      await fetch(`${API_URL}/analytics/visit`, {
        method: "POST",
      });
    } catch (error) {
      console.error(
        "No se pudo registrar la visita:",
        error
      );
    }
  },

  /**
   * Obtiene el total de visitas.
   */
  async getTotalVisits() {
    const response = await fetch(
      `${API_URL}/analytics/visits`
    );

    const data = await parseResponse(
      response,
      "No se pudo obtener el total de visitas"
    );

    return data.total_visits ?? 0;
  },

  /**
   * Obtiene el total de consultas realizadas sobre becas.
   */
  async getTotalScholarshipQueries() {
    const response = await fetch(
      `${API_URL}/analytics/scholarships/queries/total`,
    );

    const data = await parseResponse(
      response,
      "No se pudo obtener el total de consultas de becas",
    );

    return data.total_queries ?? 0;
  },

  /**
   * Registra que un usuario consultó una beca.
   */
  async registerScholarshipClick(
    scholarshipId,
    scholarshipTitle
  ) {
    const response = await fetch(
      `${API_URL}/analytics/scholarships/${encodeURIComponent(
        scholarshipId
      )}/click`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: scholarshipTitle,
        }),
      }
    );

    return parseResponse(
      response,
      "No se pudo registrar la consulta de la beca"
    );
  },

  /**
   * Obtiene el Top de becas más y menos consultadas.
   */
  async getScholarshipRanking(
    limit = 5,
    universityCenterId = ""
  ) {
    const params = new URLSearchParams({
      limit: String(limit),
    });

    if (universityCenterId) {
      params.set(
        "university_center_id",
        universityCenterId
      );
    }

    const response = await fetch(
      `${API_URL}/analytics/scholarships/ranking?${params.toString()}`
    );

    const data = await parseResponse(
      response,
      "No se pudo obtener el ranking"
    );

    return {
      mostViewed: data.most_viewed || [],
      leastViewed: data.least_viewed || [],
    };
  },

  /**
   * Obtiene la actividad reciente pública
   * para mostrarla en Home Page.
   */
  async getRecentActivity(limit = 10) {
    const response = await fetch(
      `${API_URL}/analytics/recent-activity?limit=${encodeURIComponent(
        limit
      )}`
    );

    const data = await parseResponse(
      response,
      "No se pudo obtener la actividad reciente"
    );

    return data.items || [];
  },
};