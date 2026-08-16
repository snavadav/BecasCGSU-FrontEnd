import { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { ActivityCard } from "../components/ActivityCard";
import { Modal } from "../components/Modal";
import { RankingSection } from "../components/RankingSection";
import Carrusel from "../components/Carrusel";

import girlHomepage from "../assets/home_page_girl.png";
import { AnalyticsService } from "../services/analyticsServices";
import api from "../api/axios";

const formatRelativeTime = (dateString) => {
  const date = new Date(dateString);
  const diffMs = new Date() - date;
  const diffMin = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMin < 1) return "Justo ahora";
  if (diffMin < 60) return `Hace ${diffMin} min`;
  if (diffHours < 24) return `Hace ${diffHours} h`;
  if (diffDays === 1) return "Ayer";
  if (diffDays < 7) return `Hace ${diffDays} días`;

  return date.toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const ACTIVITY_STYLES = {
  created: {
    icon: "fa-plus-circle",
    iconColor: "green-500",
    borderColor: "green-500",
    label: "Nueva beca",
  },
  updated: {
    icon: "fa-pen",
    iconColor: "blue-500",
    borderColor: "blue-500",
    label: "Beca actualizada",
  },
};

const FIELD_LABELS = {
  title: "Nombre de la beca",
  description: "Descripción",
  university_center_id: "Centro universitario",
  scholarship_type_id: "Tipo de beca",
  requirements: "Requisitos",
  monto: "Monto",
  duracion: "Duración",
  target_audience: "Público objetivo",
  frequency: "Frecuencia",
  support_type: "Tipo de apoyo",
  contact: "Contacto",
  url: "Enlace",
  application_start_date: "Fecha de inicio de convocatoria",
  application_end_date: "Fecha de cierre de convocatoria",
  status: "Estado",
};

/**
 * Página principal del portal.
 */
export function HomePage() {
  const { handleApply } = useOutletContext();

  const [mostViewed, setMostViewed] = useState([]);
  const [leastViewed, setLeastViewed] = useState([]);
  const [rankingLoading, setRankingLoading] = useState(true);
  const [rankingError, setRankingError] = useState("");
  const [centers, setCenters] = useState([]);
  const [mostViewedCenterId, setMostViewedCenterId] = useState("");
  const [leastViewedCenterId, setLeastViewedCenterId] = useState("");
  const [recentActivity, setRecentActivity] = useState([]);
  const [activityLoading, setActivityLoading] = useState(true);
  const [allActivity, setAllActivity] = useState([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");

  const loadRanking = useCallback(async () => {
    try {
      setRankingLoading(true);
      setRankingError("");

      const [mostViewedRanking, leastViewedRanking] = await Promise.all([
        AnalyticsService.getScholarshipRanking(5, mostViewedCenterId),
        AnalyticsService.getScholarshipRanking(5, leastViewedCenterId),
      ]);

      setMostViewed(mostViewedRanking.mostViewed);
      setLeastViewed(leastViewedRanking.leastViewed);
    } catch (error) {
      console.error(
        "No se pudo cargar el ranking:",
        error,
      );

      setRankingError(
        error.message ||
        "No fue posible cargar el ranking de becas.",
      );
    } finally {
      setRankingLoading(false);
    }
  }, [mostViewedCenterId, leastViewedCenterId]);

  useEffect(() => {
    loadRanking();
  }, [loadRanking]);

  useEffect(() => {
    api.get("/university-centers")
      .then((response) => setCenters(response.data))
      .catch((error) => console.error("No se pudieron cargar los centros", error));
  }, []);

  const openActivityHistory = async () => {
    setHistoryOpen(true);
    setHistoryLoading(true);
    setHistoryError("");

    try {
      const { data } = await api.get("/scholarship-activity", {
        params: { all_activity: true },
      });
      setAllActivity(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("No se pudo cargar el historial completo", error);
      setAllActivity([]);
      setHistoryError("No fue posible cargar toda la actividad.");
    } finally {
      setHistoryLoading(false);
    }
  };

  const renderActivity = (activity, compact = false) => {
    const style = ACTIVITY_STYLES[activity.action] ?? ACTIVITY_STYLES.updated;
    const center =
      activity.university_center?.acronym ??
      activity.university_center?.name;
    const changedFields = (activity.changed_fields ?? []).map(
      (field) => FIELD_LABELS[field] ?? field,
    );
    const details = activity.action === "updated"
      ? `Se actualizó: ${changedFields.join(", ")}`
      : "Nueva convocatoria disponible";

    return (
      <ActivityCard
        key={activity.id}
        icon={style.icon}
        iconColor={style.iconColor}
        borderColor={style.borderColor}
        title={`${style.label}: ${activity.scholarship_title}`}
        description={`${details}${center ? ` · ${center}` : ""} · ${formatRelativeTime(
          activity.created_at,
        )}`}
        compact={compact}
      />
    );
  };

  useEffect(() => {
    const loadRecentActivity = async () => {
      try {
        setActivityLoading(true);
        const { data } = await api.get("/scholarship-activity", {
          params: { limit: 6 },
        });
        setRecentActivity((Array.isArray(data) ? data : []).slice(0, 6));
      } catch (error) {
        console.error("No se pudo cargar la actividad reciente", error);
        setRecentActivity([]);
      } finally {
        setActivityLoading(false);
      }
    };

    loadRecentActivity();
  }, []);

  const handleRankingConsult = async (scholarship) => {
    await handleApply(scholarship);

    // Se vuelve a consultar para reflejar el clic sin recargar.
    await loadRanking();
  };

  return (
    <>
      <Carrusel />

      <article className="my-8 items-center gap-8 lg:flex">
        <img
          src={girlHomepage}
          alt="Chica en la página de inicio"
        />

        <div className="mb-4 flex flex-col items-center">
          <div className="mb-4 flex items-center justify-center gap-2">
            <FontAwesomeIcon
              icon="fas fa-info-circle"
              className="text-2xl text-ui-textMuted"
            />

            <h1 className="font-display text-3xl font-bold text-ui-textMuted">
              Bienvenido al Portal de Becas CGSU
            </h1>
          </div>

          <p className="text-lg leading-relaxed text-ui-textMuted">
            La Plataforma Única de Becas (PUB) de la Universidad de Guadalajara
            es un sistema centralizado que reúne en un solo espacio toda la
            información relacionada con apoyos económicos, estímulos académicos
            y oportunidades de financiamiento para estudiantes. Su finalidad es
            simplificar el acceso a las convocatorias, estandarizar los procesos
            y ofrecer una experiencia más transparente y eficiente, evitando que
            los alumnos tengan que buscar información dispersa en distintos
            sitios o dependencias.
            <br />
            <br />
            La importancia de esta plataforma radica en que facilita la igualdad
            de oportunidades, ya que permite que cualquier estudiante conozca,
            compare y solicite las becas disponibles de manera ágil. Además,
            mejora la gestión institucional al unificar criterios, automatizar
            trámites y asegurar un seguimiento claro de cada solicitud.
          </p>
        </div>
      </article>

      <RankingSection
        mostViewed={mostViewed}
        leastViewed={leastViewed}
        loading={rankingLoading}
        error={rankingError}
        onConsult={handleRankingConsult}
        centers={centers}
        mostViewedCenterId={mostViewedCenterId}
        leastViewedCenterId={leastViewedCenterId}
        onMostViewedCenterChange={setMostViewedCenterId}
        onLeastViewedCenterChange={setLeastViewedCenterId}
      />

      <section className="rounded-lg bg-white p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-3xl font-bold">
            Actividad reciente
          </h2>

          {recentActivity.length > 0 && (
            <button
              type="button"
              onClick={openActivityHistory}
              className="font-semibold text-primary-purple transition-colors hover:text-primary-pink hover:underline"
            >
              Ver toda la actividad
            </button>
          )}
        </div>

        <div className="space-y-1.5">
          {activityLoading && (
            <p className="text-gray-500">Cargando actividad reciente...</p>
          )}

          {!activityLoading && recentActivity.length === 0 && (
            <p className="text-gray-500">Aún no hay actividad registrada.</p>
          )}

          {recentActivity.map((activity) => renderActivity(activity, true))}
        </div>
      </section>

      <Modal
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        title="Historial completo de actividad"
      >
        <div className="space-y-3">
          {historyLoading && (
            <p className="text-gray-500">Cargando historial completo...</p>
          )}
          {!historyLoading && historyError && (
            <p className="text-red-600">{historyError}</p>
          )}
          {!historyLoading && !historyError && allActivity.length === 0 && (
            <p className="text-gray-500">Aún no hay actividad registrada.</p>
          )}
          {!historyLoading && allActivity.map((activity) => renderActivity(activity))}
        </div>
      </Modal>
    </>
  );
}
