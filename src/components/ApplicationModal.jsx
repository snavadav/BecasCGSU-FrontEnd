import { useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import PropTypes from "prop-types";

function obtenerPrimerValor(objeto, campos, valorPredeterminado = null) {
  for (const campo of campos) {
    const valor = objeto?.[campo];

    if (
      valor !== undefined &&
      valor !== null &&
      valor !== ""
    ) {
      return valor;
    }
  }

  return valorPredeterminado;
}

function formatearFecha(fecha) {
  if (!fecha) return "No especificada";

  const fechaConvertida = new Date(fecha);

  if (Number.isNaN(fechaConvertida.getTime())) {
    return String(fecha);
  }

  return fechaConvertida.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatearMonto(monto) {
  if (
    monto === undefined ||
    monto === null ||
    monto === ""
  ) {
    return "No especificado";
  }

  if (typeof monto === "number") {
    return monto.toLocaleString("es-MX", {
      style: "currency",
      currency: "MXN",
    });
  }

  const montoNumerico = Number(monto);

  if (!Number.isNaN(montoNumerico)) {
    return montoNumerico.toLocaleString("es-MX", {
      style: "currency",
      currency: "MXN",
    });
  }

  return String(monto);
}

function normalizarRequisitos(requisitos) {
  if (!requisitos) return [];

  if (Array.isArray(requisitos)) {
    return requisitos.filter(Boolean);
  }

  if (typeof requisitos === "string") {
    return requisitos
      .split(/\r?\n|•|;/)
      .map((requisito) => requisito.trim())
      .filter(Boolean);
  }

  return [];
}

function CampoInformativo({
  icono,
  etiqueta,
  valor,
  className = "",
}) {
  return (
    <div
      className={`rounded-lg border border-gray-200 bg-gray-50 p-4 ${className}`}
    >
      <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
        <FontAwesomeIcon
          icon={icono}
          className="text-primary-purple"
        />
        {etiqueta}
      </div>

      <div className="text-sm font-semibold text-primary-slate sm:text-base">
        {valor || "No especificado"}
      </div>
    </div>
  );
}

CampoInformativo.propTypes = {
  icono: PropTypes.string.isRequired,
  etiqueta: PropTypes.string.isRequired,
  valor: PropTypes.node,
  className: PropTypes.string,
};

/**
 * Muestra toda la información de una beca y redirige al
 * sitio oficial almacenado en la base de datos.
 */
export const ApplicationModal = ({
  isOpen,
  onClose,
  scholarship,
}) => {
  useEffect(() => {
    document.body.style.overflow = isOpen
      ? "hidden"
      : "unset";

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen || !scholarship) {
    return null;
  }

  const titulo = obtenerPrimerValor(
    scholarship,
    ["title", "nombre"],
    "Beca sin nombre",
  );

  const descripcion = obtenerPrimerValor(
    scholarship,
    ["description", "descripcion"],
    "No se registró una descripción para esta beca.",
  );

  const monto = formatearMonto(
    obtenerPrimerValor(
      scholarship,
      ["monto", "amount", "support_amount"],
    ),
  );

  const estado = obtenerPrimerValor(
    scholarship,
    ["status", "estado"],
    "No especificado",
  );

  const duracion = obtenerPrimerValor(
    scholarship,
    ["duracion", "duration"],
    "No especificada",
  );

  const publicoObjetivo = obtenerPrimerValor(
    scholarship,
    [
      "target_audience",
      "publico_objetivo",
      "audience",
    ],
    "No especificado",
  );

  const periodicidad = obtenerPrimerValor(
    scholarship,
    ["frequency", "periodicidad"],
    "No especificada",
  );

  const tipoApoyo = obtenerPrimerValor(
    scholarship,
    ["support_type", "tipo_apoyo"],
    "No especificado",
  );

  const contacto = obtenerPrimerValor(
    scholarship,
    ["contact", "contacto"],
    "No especificado",
  );

  const centroUniversitario =
    scholarship.university_centers?.name ||
    scholarship.university_center?.name ||
    obtenerPrimerValor(
      scholarship,
      [
        "university_center_name",
        "centro_universitario",
        "centros_universitarios",
      ],
      "No especificado",
    );

  const tipoBeca =
    scholarship.scholarship_types?.name ||
    scholarship.scholarship_type?.name ||
    obtenerPrimerValor(
      scholarship,
      ["scholarship_type_name", "categoria"],
      "No especificado",
    );

  const fechaInicio = formatearFecha(
    obtenerPrimerValor(
      scholarship,
      [
        "application_start_date",
        "start_date",
        "fecha_inicio",
      ],
    ),
  );

  const fechaCierre = formatearFecha(
    obtenerPrimerValor(
      scholarship,
      [
        "application_end_date",
        "deadline",
        "end_date",
        "fecha_cierre",
      ],
    ),
  );

  const urlAplicacion = obtenerPrimerValor(
    scholarship,
    [
      "url",
      "link",
      "enlace",
      "application_url",
      "external_url",
    ],
  );

  const requisitos = normalizarRequisitos(
    obtenerPrimerValor(
      scholarship,
      ["requirements", "requisitos"],
    ),
  );

  const abrirSitioOficial = () => {
    if (!urlAplicacion) return;

    const urlNormalizada = /^https?:\/\//i.test(
      urlAplicacion,
    )
      ? urlAplicacion
      : `https://${urlAplicacion}`;

    window.open(
      urlNormalizada,
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="scholarship-modal-title"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-white/20 bg-primary-purple p-5 sm:p-6">
          <div>
            <p className="mb-1 text-sm font-medium text-white/75">
              Información de la beca
            </p>

            <h3
              id="scholarship-modal-title"
              className="text-xl font-bold text-white sm:text-2xl"
            >
              {titulo}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-xl text-white transition-colors hover:bg-white/15"
            aria-label="Cerrar ventana"
          >
            <FontAwesomeIcon icon="fa-solid fa-times" />
          </button>
        </div>

        <div className="space-y-6 p-5 sm:p-7">
          <section className="rounded-xl border-l-4 border-primary-purple bg-purple-50 p-5">
            <div className="mb-2 flex items-center gap-2 font-bold text-primary-purple">
              <FontAwesomeIcon icon="fa-solid fa-circle-info" />
              Descripción
            </div>

            <p className="whitespace-pre-line leading-relaxed text-gray-700">
              {descripcion}
            </p>
          </section>

          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <CampoInformativo
              icono="fa-solid fa-dollar-sign"
              etiqueta="Monto"
              valor={monto}
            />

            <CampoInformativo
              icono="fa-solid fa-circle-check"
              etiqueta="Estado"
              valor={estado}
            />

            <CampoInformativo
              icono="fa-solid fa-university"
              etiqueta="Centro universitario"
              valor={centroUniversitario}
            />

            <CampoInformativo
              icono="fa-solid fa-tag"
              etiqueta="Tipo de beca"
              valor={tipoBeca}
            />

            <CampoInformativo
              icono="fa-solid fa-clock"
              etiqueta="Duración"
              valor={duracion}
            />

            <CampoInformativo
              icono="fa-solid fa-users"
              etiqueta="Público objetivo"
              valor={publicoObjetivo}
            />

            <CampoInformativo
              icono="fa-solid fa-calendar-days"
              etiqueta="Periodicidad"
              valor={periodicidad}
            />

            <CampoInformativo
              icono="fa-solid fa-hand-holding-dollar"
              etiqueta="Tipo de apoyo"
              valor={tipoApoyo}
            />

            <CampoInformativo
              icono="fa-solid fa-calendar-plus"
              etiqueta="Inicio de convocatoria"
              valor={fechaInicio}
            />

            <CampoInformativo
              icono="fa-solid fa-calendar-xmark"
              etiqueta="Cierre de convocatoria"
              valor={fechaCierre}
            />

            <CampoInformativo
              icono="fa-solid fa-address-card"
              etiqueta="Contacto"
              valor={contacto}
              className="sm:col-span-2"
            />
          </section>

          <section className="rounded-xl border-l-4 border-yellow-500 bg-yellow-50 p-5">
            <div className="mb-3 flex items-center gap-2 font-bold text-gray-800">
              <FontAwesomeIcon icon="fa-solid fa-list-check" />
              Requisitos
            </div>

            {requisitos.length > 0 ? (
              <ul className="space-y-2 text-gray-700">
                {requisitos.map((requisito, index) => (
                  <li
                    key={`${requisito}-${index}`}
                    className="flex items-start gap-2"
                  >
                    <FontAwesomeIcon
                      icon="fa-solid fa-check"
                      className="mt-1 text-green-600"
                    />
                    <span>{requisito}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-700">
                No se registraron requisitos para esta beca.
              </p>
            )}
          </section>

          {!urlAplicacion && (
            <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800">
              <FontAwesomeIcon
                icon="fa-solid fa-triangle-exclamation"
                className="mr-2"
              />
              Esta beca todavía no tiene una URL de aplicación registrada.
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-gray-200 px-5 py-3 font-semibold text-gray-800 transition-colors hover:bg-gray-300"
            >
              Cerrar
            </button>

            <button
              type="button"
              onClick={abrirSitioOficial}
              disabled={!urlAplicacion}
              className={`rounded-lg px-6 py-3 font-semibold text-white transition-all ${
                urlAplicacion
                  ? "bg-primary-purple hover:bg-primary-pink active:scale-95"
                  : "cursor-not-allowed bg-gray-400"
              }`}
            >
              <FontAwesomeIcon
                icon="fa-solid fa-arrow-up-right-from-square"
                className="mr-2"
              />
              Aplicar en el sitio oficial
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

ApplicationModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  scholarship: PropTypes.object,
};