import PropTypes from "prop-types";

/**
 * Modal genérico para mostrar contenido centrado.
 */
export const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  closeOnBackdrop = true,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={closeOnBackdrop ? onClose : undefined}
      role="presentation"
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="sticky top-0 flex items-center justify-between rounded-t-xl bg-primary-purple px-6 py-4">
          <h3 id="modal-title" className="text-xl font-bold text-white">
            {title}
          </h3>

          <button
            type="button"
            onClick={onClose}
            className="text-3xl text-white transition-all hover:text-gray-200"
            aria-label="Cerrar modal"
          >
            &times;
          </button>
        </div>

        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

Modal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  title: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};
