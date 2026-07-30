import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState } from 'react';
import PropTypes from 'prop-types';
import { Modal } from './Modal';
import UdeGLogo from '../assets/Escudo_UdeG.svg';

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
 * Scholarship Card Component
 * Displays scholarship information in a card format
 * @param {Object} props
 * @param {Object} props.scholarship - Scholarship data (raw object from API)
 * @param {Function} props.onApply - Callback when apply button is clicked
 */
export const ScholarshipCard = ({ scholarship, onApply }) => {
  const [showModal, setShowModal] = useState(false);

  const isOpen = scholarship.status === 'active';
  const centerName = scholarship.university_centers?.name ?? '';
  const isExternal = centerName !== '' && !centerName.toLowerCase().includes('universidad de guadalajara') && !centerName.toLowerCase().includes('centro universitario');

  const scholarshipColor = isExternal ? 'accent-magenta' : 'accent-mint';
  const borderColor = isOpen ? `border-${scholarshipColor}` : 'border-red-500 opacity-70';
  const statusBadge = STATUS_COLORS[scholarship.status] ?? 'bg-gray-500';
  const statusText = STATUS_LABELS[scholarship.status] ?? scholarship.status;

  const formattedAmount = scholarship.monto != null
    ? `$${Number(scholarship.monto).toLocaleString()}`
    : '—';

  const formattedDeadline = scholarship.application_end_date
    ? new Date(scholarship.application_end_date).toLocaleDateString('es-MX')
    : '—';

  return (
    <>
    <div 
      className={`bg-white p-4 sm:p-6 rounded-lg shadow-sm hover:shadow-md transition-all border-l-4 cursor-pointer ${borderColor}`}
      onClick={() => setShowModal(true)}
      role="button"
      tabIndex={0}
      onKeyPress={(e) => e.key === 'Enter' && setShowModal(true)}
      aria-label={`Ver detalles de ${scholarship.title}`}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start mb-4 gap-3">
        <div className="flex-1 w-full">
          <h3 className="text-lg sm:text-xl font-bold text-primary-slate mb-3 line-clamp-2">
            {scholarship.title}
          </h3>

          <div className="mb-3">
            {isExternal ? (
              <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-accent-magenta/10 border border-accent-magenta rounded-full text-xs font-semibold text-accent-magenta">
                <FontAwesomeIcon icon="fa-solid fa-globe" className="w-3.5 h-3.5" />
                Beca Externa
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-accent-mint/10 border border-accent-mint rounded-full text-xs font-semibold text-accent-mint">
                <img src={UdeGLogo} alt="UdeG" className="w-4 h-4 object-contain" />
                Universidad de Guadalajara
              </span>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-800">
              <FontAwesomeIcon icon="fa-solid fa-university" className={`w-4 text-${scholarshipColor} flex-shrink-0`} />
              <span className="truncate">{centerName || '—'}</span>
            </div>

            <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600">
              <FontAwesomeIcon icon="fa-solid fa-calendar" className={`w-4 text-${scholarshipColor} flex-shrink-0`} />
              <span className="truncate">Límite: {formattedDeadline}</span>
            </div>
          </div>
        </div>

        <span className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap self-start sm:self-auto ${statusBadge} text-white`}>
          {statusText}
        </span>
      </div>

      {/* Description */}
      <p className="text-sm sm:text-base text-gray-700 mb-4 line-clamp-3">
        {scholarship.description}
      </p>

      {/* Footer */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mt-auto pt-4 border-t border-gray-100">
        <span className="text-xl sm:text-2xl font-bold text-primary-slate">
          {formattedAmount}
        </span>

        <button
          onClick={(e) => {
            e.stopPropagation();
            if (isOpen) {
              onApply(scholarship);
            }
          }}
          disabled={!isOpen}
          className={`w-full sm:w-auto px-4 sm:px-5 py-2 sm:py-2.5 rounded-lg font-semibold transition-all text-sm sm:text-base ${
            isOpen
              ? 'bg-primary-purple text-white hover:bg-primary-pink active:scale-95'
              : 'bg-gray-200 text-gray-500 cursor-not-allowed'
          }`}
          aria-label={isOpen ? `Aplicar a ${scholarship.title}` : 'Beca no disponible'}
        >
          {isOpen ? (
            <>
              <FontAwesomeIcon icon="fa-solid fa-paper-plane" className="mr-2" />
              Aplicar
            </>
          ) : (
            'Ver Detalles'
          )}
        </button>
      </div>
    </div>

    {/* Modal — mismo diseño que AdminPage */}
    <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Detalles de la Beca">
      <div className="space-y-4">
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-primary-slate mb-2">
            {scholarship.title}
          </h2>
          <p className="text-gray-500">{centerName}</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-green-50 p-4 rounded-lg border-l-4 border-primary-mint">
            <div className="text-xs text-gray-700 mb-1">Monto</div>
            <div className="text-2xl font-bold text-primary-mint">{formattedAmount}</div>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-primary-cyan">
            <div className="text-xs text-gray-700 mb-1">Estado</div>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold text-white ${statusBadge}`}>
              {statusText}
            </span>
          </div>
        </div>

        <div className="bg-gray-50 p-3 rounded-lg">
          <div className="text-xs text-gray-500 mb-1">Duración</div>
          <div className="font-semibold">{scholarship.duracion ?? "—"}</div>
        </div>

        <div className="bg-purple-50 p-4 rounded-lg border-l-4 border-primary-purple">
          <div className="text-sm font-semibold text-gray-700 mb-2">Descripción</div>
          <p className="text-gray-700">{scholarship.description}</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-50 p-3 rounded-lg">
            <div className="text-xs text-gray-500 mb-1">A quién va dirigido</div>
            <div className="text-sm text-gray-800">{scholarship.target_audience || "—"}</div>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg">
            <div className="text-xs text-gray-500 mb-1">Periodicidad</div>
            <div className="text-sm text-gray-800">{scholarship.frequency || "—"}</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-50 p-3 rounded-lg">
            <div className="text-xs text-gray-500 mb-1">Tipo de apoyo</div>
            <div className="text-sm text-gray-800">{scholarship.support_type || "—"}</div>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg">
            <div className="text-xs text-gray-500 mb-1">Contacto</div>
            <div className="text-sm text-gray-800">{scholarship.contact || "—"}</div>
          </div>
        </div>

        {scholarship.url && (
          <div className="bg-gray-50 p-3 rounded-lg">
            <div className="text-xs text-gray-500 mb-1">Link</div>
            <a
              href={scholarship.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary-purple underline"
            >
              {scholarship.url}
            </a>
          </div>
        )}

        <div className="bg-yellow-50 p-4 rounded-lg border-l-4 border-primary-cyan">
          <div className="text-sm font-semibold text-gray-700 mb-2">Requisitos</div>
          {Array.isArray(scholarship.requirements) && scholarship.requirements.length > 0 ? (
            <ul className="list-disc list-inside text-gray-700">
              {scholarship.requirements.map((req, i) => (
                <li key={i}>{req}</li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-700">Sin requisitos registrados</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-50 p-3 rounded-lg">
            <div className="text-xs text-gray-500 mb-1">Inicio de convocatoria</div>
            <div className="font-semibold">
              {scholarship.application_start_date
                ? new Date(scholarship.application_start_date).toLocaleDateString("es-MX")
                : "—"}
            </div>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg">
            <div className="text-xs text-gray-500 mb-1">Cierre de convocatoria</div>
            <div className="font-semibold">{formattedDeadline}</div>
          </div>
        </div>

        <div className="flex gap-3 pt-4 border-t">
          <button
            onClick={() => setShowModal(false)}
            className="flex-1 px-4 py-3 bg-gray-300 text-gray-900 rounded-lg font-semibold hover:bg-gray-400 transition-all"
          >
            Cerrar
          </button>
          {isOpen && (
            <button
              onClick={() => {
                setShowModal(false);
                onApply(scholarship);
              }}
              className="flex-1 px-4 py-3 bg-primary-purple text-white rounded-lg font-semibold hover:bg-primary-pink transition-all"
            >
              <FontAwesomeIcon icon="fa-solid fa-paper-plane" className="mr-2" />
              Aplicar Ahora
            </button>
          )}
        </div>
      </div>
    </Modal>
    </>
  );
};

ScholarshipCard.propTypes = {
  scholarship: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    title: PropTypes.string.isRequired,
    description: PropTypes.string,
    status: PropTypes.string.isRequired,
    monto: PropTypes.number,
    duracion: PropTypes.string,
    target_audience: PropTypes.string,
    frequency: PropTypes.string,
    support_type: PropTypes.string,
    contact: PropTypes.string,
    url: PropTypes.string,
    application_start_date: PropTypes.string,
    application_end_date: PropTypes.string,
    requirements: PropTypes.arrayOf(PropTypes.string),
    university_centers: PropTypes.shape({
      name: PropTypes.string,
      acronym: PropTypes.string,
    }),
  }).isRequired,
  onApply: PropTypes.func.isRequired,
};