import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import PropTypes from "prop-types";

import UdeGLogo from "../assets/Escudo_UdeG.svg";


const STATUS_LABELS = {
  active: "Activa",
  draft: "Borrador",
  closed: "Cerrada",
  archived: "Archivada",
};


const STATUS_COLORS = {
  active: "bg-primary-mint",
  draft: "bg-gray-400",
  closed: "bg-red-500",
  archived: "bg-gray-500",
};


/**
 * Tarjeta de beca.
 *
 * La tarjeta ya no abre un Modal propio. En su lugar utiliza
 * `onApply(scholarship)`, que abre ApplicationModal desde UserLayout.
 */
export const ScholarshipCard = ({
  scholarship,
  onApply,
}) => {
  const isOpen =
    scholarship.status === "active";

  const centerName =
    scholarship.university_centers?.name ??
    scholarship.university_center?.name ??
    "";

  const normalizedCenter =
    centerName.toLowerCase();

  const isExternal =
    centerName !== "" &&
    !normalizedCenter.includes(
      "universidad de guadalajara",
    ) &&
    !normalizedCenter.includes(
      "centro universitario",
    );

  const scholarshipColor =
    isExternal
      ? "accent-magenta"
      : "accent-mint";

  const borderColor =
    isOpen
      ? `border-${scholarshipColor}`
      : "border-red-500 opacity-70";

  const statusBadge =
    STATUS_COLORS[scholarship.status] ??
    "bg-gray-500";

  const statusText =
    STATUS_LABELS[scholarship.status] ??
    scholarship.status ??
    "Sin estado";

  const formattedAmount =
    scholarship.monto !== undefined &&
    scholarship.monto !== null &&
    scholarship.monto !== ""
      ? `$${Number(
          scholarship.monto,
        ).toLocaleString("es-MX")}`
      : "—";

  const formattedDeadline =
    scholarship.application_end_date
      ? new Date(
          scholarship.application_end_date,
        ).toLocaleDateString("es-MX")
      : "—";

  const openDetails = () => {
    onApply(scholarship);
  };

  return (
    <article
      className={`cursor-pointer rounded-lg border-l-4 bg-white p-4 shadow-sm transition-all hover:shadow-md sm:p-6 ${borderColor}`}
      onClick={openDetails}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (
          event.key === "Enter" ||
          event.key === " "
        ) {
          event.preventDefault();
          openDetails();
        }
      }}
      aria-label={`Ver detalles de ${scholarship.title}`}
    >
      <div className="mb-4 flex flex-col items-start justify-between gap-3 sm:flex-row">
        <div className="w-full flex-1">
          <h3 className="mb-3 line-clamp-2 text-lg font-bold text-primary-slate sm:text-xl">
            {scholarship.title}
          </h3>

          <div className="mb-3">
            {isExternal ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-accent-magenta bg-accent-magenta/10 px-3 py-1.5 text-xs font-semibold text-accent-magenta">
                <FontAwesomeIcon
                  icon="fa-solid fa-globe"
                  className="h-3.5 w-3.5"
                />
                Beca Externa
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 rounded-full border border-accent-mint bg-accent-mint/10 px-3 py-1.5 text-xs font-semibold text-accent-mint">
                <img
                  src={UdeGLogo}
                  alt="UdeG"
                  className="h-4 w-4 object-contain"
                />
                Universidad de Guadalajara
              </span>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-gray-800 sm:text-sm">
              <FontAwesomeIcon
                icon="fa-solid fa-university"
                className={`w-4 flex-shrink-0 text-${scholarshipColor}`}
              />

              <span className="truncate">
                {centerName || "—"}
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-600 sm:text-sm">
              <FontAwesomeIcon
                icon="fa-solid fa-calendar"
                className={`w-4 flex-shrink-0 text-${scholarshipColor}`}
              />

              <span className="truncate">
                Límite: {formattedDeadline}
              </span>
            </div>
          </div>
        </div>

        <span
          className={`self-start whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold text-white sm:self-auto ${statusBadge}`}
        >
          {statusText}
        </span>
      </div>

      <p className="mb-4 line-clamp-3 text-sm text-gray-700 sm:text-base">
        {scholarship.description ||
          "Sin descripción registrada."}
      </p>

      <div className="mt-auto flex flex-col items-start justify-between gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center">
        <span className="text-xl font-bold text-primary-slate sm:text-2xl">
          {formattedAmount}
        </span>

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            openDetails();
          }}
          className="w-full rounded-lg bg-primary-purple px-4 py-2 font-semibold text-white transition-all hover:bg-primary-pink active:scale-95 sm:w-auto sm:px-5 sm:py-2.5"
          aria-label={`Consultar ${scholarship.title}`}
        >
          <FontAwesomeIcon
            icon="fa-solid fa-circle-info"
            className="mr-2"
          />
          {isOpen
            ? "Aplicar"
            : "Ver detalles"}
        </button>
      </div>
    </article>
  );
};


ScholarshipCard.propTypes = {
  scholarship: PropTypes.shape({
    id: PropTypes.oneOfType([
      PropTypes.string,
      PropTypes.number,
    ]),
    title: PropTypes.string.isRequired,
    description: PropTypes.string,
    status: PropTypes.string,
    monto: PropTypes.oneOfType([
      PropTypes.number,
      PropTypes.string,
    ]),
    duracion: PropTypes.string,
    target_audience: PropTypes.string,
    frequency: PropTypes.string,
    support_type: PropTypes.string,
    contact: PropTypes.string,
    url: PropTypes.string,
    link: PropTypes.string,
    application_url: PropTypes.string,
    application_start_date: PropTypes.string,
    application_end_date: PropTypes.string,
    requirements: PropTypes.arrayOf(
      PropTypes.string,
    ),
    university_centers: PropTypes.shape({
      name: PropTypes.string,
      acronym: PropTypes.string,
    }),
    university_center: PropTypes.shape({
      name: PropTypes.string,
    }),
  }).isRequired,
  onApply: PropTypes.func.isRequired,
};