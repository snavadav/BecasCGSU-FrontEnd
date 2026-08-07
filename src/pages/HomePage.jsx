import { useCallback, useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { StatCard } from "../components/StatCard";
import { ScholarshipCard } from "../components/ScholarshipCard";
import { RankingSection } from "../components/RankingSection";
import Carrusel from "../components/Carrusel";

import { ROUTES } from "../constants";
import Scholarships from "../mocks/scholarships.json";
import girlHomepage from "../assets/home_page_girl.png";
import { useTotalVisits } from "../hooks/useTotalVisits";
import { AnalyticsService } from "../services/analyticsServices";
import api from "../api/axios";

/**
 * Página principal del portal.
 */
export function HomePage() {
  const totalVisits = useTotalVisits();
  const { handleApply } = useOutletContext();

  const [mostViewed, setMostViewed] = useState([]);
  const [leastViewed, setLeastViewed] = useState([]);
  const [rankingLoading, setRankingLoading] = useState(true);
  const [rankingError, setRankingError] = useState("");
  const [centers, setCenters] = useState([]);
  const [mostViewedCenterId, setMostViewedCenterId] = useState("");
  const [leastViewedCenterId, setLeastViewedCenterId] = useState("");

  const featuredScholarships = Scholarships.filter(
    (scholarship) => scholarship.featured,
  );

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

      <section className="my-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:my-16 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard
          icon="fas fa-award"
          color="brand-slate"
          number="127"
          label="Becas Activas"
        />

        <StatCard
          icon="fas fa-users"
          color="brand-cyan2"
          number="3,542"
          label="Estudiantes Beneficiados"
        />

        <StatCard
          icon="fas fa-dollar-sign"
          color="accent-magenta"
          number="45"
          isMoney
          label="Monto Total Otorgado"
        />

        <StatCard
          icon="fas fa-handshake"
          color="brand-slate2"
          number="23"
          label="Instituciones Aliadas"
        />

        <StatCard
          icon="fas fa-users"
          color="white"
          number={totalVisits ?? "..."}
          label="Consultas Totales"
        />
      </section>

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

      <section>
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-3xl font-bold">
            Becas Destacadas
          </h2>

          <Link
            to={ROUTES.SCHOLARSHIPS}
            className="font-semibold text-primary-purple transition-colors hover:text-primary-pink hover:underline"
          >
            Ver Todas →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featuredScholarships.map((scholarship) => (
            <ScholarshipCard
              key={scholarship.id}
              scholarship={scholarship}
              onApply={handleApply}
            />
          ))}
        </div>
      </section>
    </>
  );
}
