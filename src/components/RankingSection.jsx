import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import PropTypes from "prop-types";
import { useEffect, useState } from "react";

const MEDAL_STYLES = [
  "bg-yellow-100 text-yellow-700",
  "bg-gray-200 text-gray-700",
  "bg-orange-100 text-orange-700",
];

function RankingSkeleton() {
  return (
    <section
      className="mb-12 grid grid-cols-1 gap-6 lg:grid-cols-2"
      aria-label="Cargando ranking de becas"
      aria-busy="true"
    >
      {["most", "least"].map((variant) => (
        <article
          key={variant}
          className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
        >
          <div
            className={`h-28 animate-pulse ${
              variant === "most" ? "bg-primary-purple" : "bg-brand-slate"
            }`}
          />

          <div className="space-y-5 p-6">
            <div className="h-6 w-20 animate-pulse rounded-full bg-gray-200" />
            <div className="h-6 w-4/5 animate-pulse rounded bg-gray-200" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-gray-100" />
            <div className="grid grid-cols-2 gap-3">
              <div className="h-16 animate-pulse rounded-xl bg-gray-100" />
              <div className="h-16 animate-pulse rounded-xl bg-gray-100" />
            </div>
            <div className="h-11 animate-pulse rounded-xl bg-gray-200" />
          </div>
        </article>
      ))}
    </section>
  );
}

function RankingList({
  title,
  subtitle,
  icon,
  scholarships,
  variant,
  onConsult,
  centers,
  selectedCenterId,
  onCenterChange,
}) {
  const isMostViewed = variant === "most";
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    setCurrentIndex((index) => (
      scholarships.length === 0
        ? 0
        : Math.min(index, scholarships.length - 1)
    ));
  }, [scholarships.length]);

  useEffect(() => {
    if (scholarships.length < 2 || isPaused) return undefined;

    const interval = window.setInterval(() => {
      setCurrentIndex((index) => (index + 1) % scholarships.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, [currentIndex, isPaused, scholarships.length]);

  const goToPrevious = () => {
    setCurrentIndex((index) => (
      index === 0 ? scholarships.length - 1 : index - 1
    ));
  };

  const goToNext = () => {
    setCurrentIndex((index) => (index + 1) % scholarships.length);
  };

  return (
    <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      <header
        className={`flex items-start justify-between gap-4 px-6 py-5 text-white ${
          isMostViewed
            ? "bg-primary-purple"
            : "bg-brand-slate"
        }`}
      >
        <div>
          <h2 className="text-xl font-bold text-white">
            <FontAwesomeIcon
              icon={icon}
              className="mr-2"
            />
            {title}
          </h2>

          <p className="mt-1 text-sm text-white/80">
            {subtitle}
          </p>
        </div>

        <div className="flex flex-col items-end gap-2">
          <span className="whitespace-nowrap rounded-full bg-white/20 px-3 py-1 text-sm font-semibold">Top 5</span>
          <select
            value={selectedCenterId}
            onChange={(event) => onCenterChange(event.target.value)}
            aria-label={`Filtrar ${title} por centro universitario`}
            className="max-w-44 rounded-lg bg-white px-2 py-1.5 text-xs font-semibold text-primary-slate outline-none"
          >
            <option value="">Todos los centros</option>
            {centers.map((center) => (
              <option key={center.id} value={center.id}>{center.acronym || center.name}</option>
            ))}
          </select>
        </div>
      </header>

      <div
        className="relative"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setIsPaused(false);
          }
        }}
      >
        {scholarships.length === 0 ? (
          <div className="px-6 py-10 text-center text-gray-500">
            Todavía no hay suficientes becas para mostrar.
          </div>
        ) : (
          <>
            <div className="overflow-hidden">
              <div
                className="flex transition-transform duration-500 ease-out"
                style={{ transform: `translateX(-${currentIndex * 100}%)` }}
              >
                {scholarships.map((scholarship, index) => (
                  <div
                    key={`${variant}-${scholarship.id}`}
                    className="w-full flex-shrink-0 p-6"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-bold ${
                          MEDAL_STYLES[index] || "bg-blue-50 text-brand-slate"
                        }`}
                      >
                        {index < 3 && <FontAwesomeIcon icon="fas fa-medal" />}
                        Lugar {index + 1}
                      </span>
                      <span className="text-sm font-semibold text-gray-500">
                        {scholarship.views} {scholarship.views === 1 ? "consulta" : "consultas"}
                      </span>
                    </div>

                    <h3 className="mt-5 line-clamp-2 min-h-14 text-xl font-bold text-primary-slate">
                      {scholarship.title}
                    </h3>

                    <p className="mt-2 truncate text-sm text-gray-500">
                      <FontAwesomeIcon icon="fas fa-building-columns" className="mr-2" />
                      {scholarship.university_centers?.acronym ||
                        scholarship.university_centers?.name ||
                        "Centro universitario no especificado"}
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-gray-50 p-3">
                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Tipo</p>
                        <p className="mt-1 truncate text-sm font-semibold text-primary-slate">
                          {scholarship.scholarship_types?.name || "No especificado"}
                        </p>
                      </div>
                      <div className="rounded-xl bg-gray-50 p-3">
                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Monto</p>
                        <p className="mt-1 truncate text-sm font-semibold text-primary-slate">
                          {scholarship.monto !== null && scholarship.monto !== undefined
                            ? `$${Number(scholarship.monto).toLocaleString("es-MX")}`
                            : "No especificado"}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onConsult(scholarship)}
                      className={`mt-5 w-full rounded-xl px-4 py-3 text-sm font-bold transition-all active:scale-[0.98] ${
                        isMostViewed
                          ? "bg-primary-purple text-white hover:bg-primary-pink"
                          : "bg-brand-slate text-white hover:bg-primary-purple"
                      }`}
                    >
                      Ver información de la beca
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {scholarships.length > 1 && (
              <div className="flex items-center justify-between gap-4 border-t border-gray-100 px-6 py-4">
                <button
                  type="button"
                  onClick={goToPrevious}
                  aria-label={`Ver beca anterior de ${title}`}
                  className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-white text-primary-slate shadow-sm ring-1 ring-gray-200 transition hover:scale-105 hover:text-primary-purple focus:outline-none focus:ring-2 focus:ring-primary-cyan"
                >
                  <FontAwesomeIcon icon="fas fa-chevron-left" />
                </button>

                <div className="flex min-w-0 justify-center gap-2" aria-label={`Becas de ${title}`}>
                  {scholarships.map((scholarship, index) => (
                    <button
                      key={scholarship.id}
                      type="button"
                      onClick={() => setCurrentIndex(index)}
                      aria-label={`Ir a la beca ${index + 1}`}
                      aria-current={index === currentIndex ? "true" : undefined}
                      className={`h-2.5 rounded-full transition-all ${
                        index === currentIndex
                          ? "w-7 bg-primary-purple"
                          : "w-2.5 bg-gray-300 hover:bg-gray-400"
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={goToNext}
                  aria-label={`Ver siguiente beca de ${title}`}
                  className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-white text-primary-slate shadow-sm ring-1 ring-gray-200 transition hover:scale-105 hover:text-primary-purple focus:outline-none focus:ring-2 focus:ring-primary-cyan"
                >
                  <FontAwesomeIcon icon="fas fa-chevron-right" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </article>
  );
}

RankingList.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string.isRequired,
  icon: PropTypes.string.isRequired,
  scholarships: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([
        PropTypes.string,
        PropTypes.number,
      ]).isRequired,
      title: PropTypes.string.isRequired,
      views: PropTypes.number.isRequired,
      monto: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      scholarship_types: PropTypes.shape({
        name: PropTypes.string,
      }),
      university_centers: PropTypes.shape({
        name: PropTypes.string,
        acronym: PropTypes.string,
      }),
    }),
  ).isRequired,
  variant: PropTypes.oneOf(["most", "least"]).isRequired,
  onConsult: PropTypes.func.isRequired,
  centers: PropTypes.array.isRequired,
  selectedCenterId: PropTypes.string.isRequired,
  onCenterChange: PropTypes.func.isRequired,
};

export function RankingSection({
  mostViewed,
  leastViewed,
  loading,
  error,
  onConsult,
  centers,
  mostViewedCenterId,
  leastViewedCenterId,
  onMostViewedCenterChange,
  onLeastViewedCenterChange,
}) {
  const hasRanking = mostViewed.length > 0 || leastViewed.length > 0;

  if (loading && !hasRanking) {
    return <RankingSkeleton />;
  }

  if (error) {
    return (
      <section className="mb-12 rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-700">
        <FontAwesomeIcon
          icon="fas fa-triangle-exclamation"
          className="mr-2"
        />
        {error}
      </section>
    );
  }

  return (
    <section
      className={`mb-12 grid grid-cols-1 gap-6 transition-opacity lg:grid-cols-2 ${
        loading ? "pointer-events-none opacity-70" : "opacity-100"
      }`}
      aria-busy={loading}
    >
      <RankingList
        title="Becas más consultadas"
        subtitle="Las cinco becas con mayor número de consultas"
        icon="fas fa-arrow-trend-up"
        scholarships={mostViewed}
        variant="most"
        onConsult={onConsult}
        centers={centers}
        selectedCenterId={mostViewedCenterId}
        onCenterChange={onMostViewedCenterChange}
      />

      <RankingList
        title="Becas menos consultadas"
        subtitle="Las cinco becas que necesitan mayor difusión"
        icon="fas fa-arrow-trend-down"
        scholarships={leastViewed}
        variant="least"
        onConsult={onConsult}
        centers={centers}
        selectedCenterId={leastViewedCenterId}
        onCenterChange={onLeastViewedCenterChange}
      />
    </section>
  );
}

RankingSection.propTypes = {
  mostViewed: PropTypes.array.isRequired,
  leastViewed: PropTypes.array.isRequired,
  loading: PropTypes.bool.isRequired,
  error: PropTypes.string,
  onConsult: PropTypes.func.isRequired,
  centers: PropTypes.array.isRequired,
  mostViewedCenterId: PropTypes.string.isRequired,
  leastViewedCenterId: PropTypes.string.isRequired,
  onMostViewedCenterChange: PropTypes.func.isRequired,
  onLeastViewedCenterChange: PropTypes.func.isRequired,
};

