import { useEffect, useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useNavigate } from "react-router-dom";
import PropTypes from "prop-types";

const ACTION_META = {
  created: {
    label: "Nueva beca",
    icon: "fas fa-circle-plus",
  },
  updated: {
    label: "Beca actualizada",
    icon: "fas fa-pen-to-square",
  },
  deleted: {
    label: "Beca retirada",
    icon: "fas fa-box-archive",
  },
};

function formatDate(dateString) {
  if (!dateString) {
    return "Fecha no disponible";
  }

  return new Date(dateString).toLocaleString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function RecentActivityCarousel({ items }) {
  const navigate = useNavigate();

  const safeItems = useMemo(() => items || [], [items]);

  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
  }, [safeItems.length]);

  useEffect(() => {
    if (safeItems.length <= 1) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setIndex(
        (current) =>
          (current + 1) % safeItems.length,
      );
    }, 5000);

    return () => {
      window.clearInterval(timer);
    };
  }, [safeItems.length]);

  const previous = () => {
    setIndex((current) =>
      current === 0
        ? safeItems.length - 1
        : current - 1,
    );
  };

  const next = () => {
    setIndex(
      (current) =>
        (current + 1) % safeItems.length,
    );
  };

  const handleViewMore = (activity) => {
    if (!activity?.scholarship_id) {
      return;
    }

    navigate("/becas", {
      state: {
        openScholarshipId:
          activity.scholarship_id,
        scholarshipTitle:
          activity.scholarship_title,
      },
    });
  };

  if (safeItems.length === 0) {
    return (
      <section className="mb-12 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <header className="bg-brand-slate px-6 py-5 text-white">
          <h2 className="text-xl font-bold text-white">
            <FontAwesomeIcon
              icon="fas fa-clock-rotate-left"
              className="mr-2"
            />
            Actividad reciente
          </h2>

          <p className="mt-1 text-sm text-white/80">
            Últimos movimientos realizados en las
            becas
          </p>
        </header>

        <div className="bg-blue-50/50 px-6 py-12 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-2xl text-brand-slate">
            <FontAwesomeIcon icon="fas fa-bell" />
          </div>

          <p className="font-semibold text-primary-slate">
            Aún no hay movimientos recientes.
          </p>
        </div>
      </section>
    );
  }

  const item = safeItems[index];

  const meta =
    ACTION_META[item.action] || {
      label: "Movimiento de beca",
      icon: "fas fa-bell",
    };

  const canView =
    item.action !== "deleted" &&
    Boolean(item.scholarship_id);

  return (
    <section className="mb-12 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      {/* ENCABEZADO SIMILAR A TOP 5 */}
      <header className="flex flex-col gap-4 bg-brand-slate px-6 py-5 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">
            <FontAwesomeIcon
              icon="fas fa-clock-rotate-left"
              className="mr-2"
            />

            Actividad reciente
          </h2>

          <p className="mt-1 text-sm text-white/80">
            Conoce los últimos movimientos de
            nuestras becas
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="mr-2 whitespace-nowrap rounded-full bg-white/20 px-3 py-1 text-sm font-semibold">
            {index + 1} / {safeItems.length}
          </span>

          <button
            type="button"
            onClick={previous}
            aria-label="Actividad anterior"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition-all hover:bg-white hover:text-brand-slate active:scale-95"
          >
            <FontAwesomeIcon icon="fas fa-chevron-left" />
          </button>

          <button
            type="button"
            onClick={next}
            aria-label="Actividad siguiente"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition-all hover:bg-white hover:text-brand-slate active:scale-95"
          >
            <FontAwesomeIcon icon="fas fa-chevron-right" />
          </button>
        </div>
      </header>

      {/* CUERPO */}
      <div className="relative min-h-[310px] bg-gradient-to-r from-blue-50 via-white to-blue-50/40">
        <div
          key={
            item.id ||
            `${item.scholarship_id}-${index}`
          }
          className="flex min-h-[310px] animate-[fadeIn_.35s_ease-out] flex-col gap-7 px-7 py-10 md:flex-row md:items-center md:px-12"
        >
          {/* ICONO GRANDE */}
          <div className="relative flex-shrink-0">
            <div className="absolute -inset-3 rounded-full bg-blue-100/50" />

            <div className="relative flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-blue-100 text-3xl text-brand-slate shadow-md md:h-28 md:w-28 md:text-4xl">
              <FontAwesomeIcon
                icon={meta.icon}
              />
            </div>
          </div>

          {/* INFORMACIÓN */}
          <div className="min-w-0 flex-1">
            <div className="mb-3 flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-blue-100 px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-brand-slate">
                {meta.label}
              </span>

              <span className="text-sm text-gray-500">
                <FontAwesomeIcon
                  icon="fas fa-calendar-days"
                  className="mr-2 text-brand-slate"
                />

                {formatDate(item.created_at)}
              </span>
            </div>

            <h3 className="text-2xl font-bold text-primary-slate md:text-3xl">
              {item.scholarship_title}
            </h3>

            <div className="mt-4 inline-flex items-center rounded-lg border border-blue-100 bg-white px-4 py-2 text-gray-600 shadow-sm">
              <FontAwesomeIcon
                icon="fas fa-building-columns"
                className="mr-3 text-brand-slate"
              />

              <span>
                {item.center_acronym ||
                  item.center_name ||
                  "Centro universitario no especificado"}
              </span>
            </div>

            {canView && (
              <div className="mt-7">
                <button
                  type="button"
                  onClick={() =>
                    handleViewMore(item)
                  }
                  className="rounded-lg bg-primary-purple px-5 py-2.5 font-semibold text-white transition-all hover:bg-primary-pink active:scale-95"
                >
                  <FontAwesomeIcon
                    icon="fas fa-circle-info"
                    className="mr-2"
                  />

                  Ver más
                </button>
              </div>
            )}

            {item.action === "deleted" && (
              <p className="mt-6 text-sm italic text-gray-400">
                Esta beca ya no se encuentra
                disponible.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* PUNTOS */}
      <div className="flex justify-center gap-2 border-t border-gray-100 bg-white py-5">
        {safeItems.map(
          (activity, activityIndex) => (
            <button
              key={
                activity.id ||
                activityIndex
              }
              type="button"
              onClick={() =>
                setIndex(activityIndex)
              }
              aria-label={`Ir a actividad ${
                activityIndex + 1
              }`}
              className={`h-2.5 rounded-full transition-all ${
                activityIndex === index
                  ? "w-8 bg-brand-slate"
                  : "w-2.5 bg-blue-200 hover:bg-blue-300"
              }`}
            />
          ),
        )}
      </div>
    </section>
  );
}

RecentActivityCarousel.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.object,
  ).isRequired,
};