import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import PropTypes from "prop-types";

const MEDAL_STYLES = [
  "bg-yellow-100 text-yellow-700",
  "bg-gray-200 text-gray-700",
  "bg-orange-100 text-orange-700",
];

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

      <div className="divide-y divide-gray-100">
        {scholarships.length === 0 ? (
          <div className="px-6 py-10 text-center text-gray-500">
            Todavía no hay suficientes becas para mostrar.
          </div>
        ) : (
          scholarships.map((scholarship, index) => (
            <div
              key={`${variant}-${scholarship.id}`}
              className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-gray-50"
            >
              <div className="flex min-w-0 items-center gap-4">
                <div
                  className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full font-bold ${
                    MEDAL_STYLES[index] ||
                    "bg-blue-50 text-brand-slate"
                  }`}
                >
                  {index < 3 ? (
                    <FontAwesomeIcon icon="fas fa-medal" />
                  ) : (
                    index + 1
                  )}
                </div>

                <div className="min-w-0">
                  <p className="truncate font-semibold text-primary-slate">
                    {scholarship.title}
                  </p>

                  <p className="text-sm text-gray-500">
                    {scholarship.views}{" "}
                    {scholarship.views === 1
                      ? "consulta"
                      : "consultas"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onConsult(scholarship)}
                className={`flex-shrink-0 rounded-lg px-4 py-2 text-sm font-semibold transition-all active:scale-95 ${
                  isMostViewed
                    ? "bg-primary-purple text-white hover:bg-primary-pink"
                    : "border border-brand-slate text-brand-slate hover:bg-brand-slate hover:text-white"
                }`}
              >
                Consultar
              </button>
            </div>
          ))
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
  if (loading) {
    return (
      <section className="mb-12 rounded-2xl border border-gray-200 bg-white p-10 text-center text-gray-500 shadow-sm">
        <FontAwesomeIcon
          icon="fas fa-spinner"
          className="mr-2 animate-spin"
        />
        Cargando ranking de becas...
      </section>
    );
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
    <section className="mb-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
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
