import {
    useEffect,
    useState,
    useCallback,
    useMemo,
    useRef,
} from 'react';

import api from '../api/axios';
import { ScholarshipCard } from './ScholarshipCard';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { ERROR_MESSAGES } from '../constants';
import PropTypes from 'prop-types';

/**
 * Scholarships List Component
 * Displays a list of scholarships with pagination
 *
 * @param {Object} props
 * @param {string} props.viewType - Display type ('list' or 'grid')
 * @param {Object} props.filters - Active filters
 * @param {Function} props.handleApply - Callback when scholarship details are opened
 * @param {string|number|null} props.autoOpenScholarshipId
 *        ID de la beca que debe abrirse automáticamente
 *        al llegar desde Actividad reciente.
 */
export const ScholarshipsList = ({
    viewType,
    filters,
    handleApply,
    autoOpenScholarshipId = null,
}) => {
    const [scholarships, setScholarships] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState(null);
    const [totalCount, setTotalCount] = useState(0);
    const [currentOffset, setCurrentOffset] = useState(0);

    /*
     * Sirve para evitar que React abra varias veces
     * el mismo modal cuando cambia el estado.
     */
    const autoOpenedRef = useRef(false);

    const parseListResponse = useCallback((payload) => {
        if (Array.isArray(payload)) {
            return {
                items: payload,
                total: payload.length,
            };
        }

        const items =
            (Array.isArray(payload?.data) && payload.data) ||
            (Array.isArray(payload?.items) && payload.items) ||
            (Array.isArray(payload?.results) && payload.results) ||
            (Array.isArray(payload?.scholarships) && payload.scholarships) ||
            null;

        const total =
            payload?.total ??
            payload?.count ??
            payload?.total_count ??
            payload?.totalCount ??
            (Array.isArray(items) ? items.length : 0);

        return {
            items,
            total,
        };
    }, []);

    /*
     * Construye los parámetros que ya utilizaba
     * tu componente originalmente.
     */
    const buildQueryParams = useCallback(
        (offset = 0) => {
            const params = new URLSearchParams();

            if (filters?.status) {
                params.append(
                    'status',
                    filters.status,
                );
            }

            if (filters?.scholarship_type_id) {
                params.append(
                    'scholarship_type_id',
                    filters.scholarship_type_id,
                );
            }

            if (filters?.university_center_id) {
                params.append(
                    'university_center_id',
                    filters.university_center_id,
                );
            }

            if (filters?.search) {
                params.append(
                    'search',
                    filters.search,
                );
            }

            if (filters?.limit) {
                params.append(
                    'limit',
                    filters.limit,
                );
            }

            params.append(
                'offset',
                offset,
            );

            return params.toString();
        },
        [filters],
    );

    const filterKey = useMemo(() => {
        const status =
            filters?.status ?? '';

        const scholarshipTypeId =
            filters?.scholarship_type_id ?? '';

        const universityCenterId =
            filters?.university_center_id ?? '';

        const search =
            filters?.search ?? '';

        const limit =
            filters?.limit ?? '';

        return [
            status,
            scholarshipTypeId,
            universityCenterId,
            search,
            limit,
        ].join('|');
    }, [
        filters?.status,
        filters?.scholarship_type_id,
        filters?.university_center_id,
        filters?.search,
        filters?.limit,
    ]);

    /*
     * -------------------------------------------------
     * CARGA NORMAL DE BECAS
     * -------------------------------------------------
     *
     * Esta parte conserva tu funcionamiento original.
     */
    useEffect(() => {
        const controller =
            new AbortController();

        const fetchScholarships =
            async () => {
                try {
                    setLoading(true);

                    // Reiniciar paginación cuando
                    // cambian los filtros.
                    setCurrentOffset(0);

                    const queryString =
                        buildQueryParams(0);

                    const url =
                        queryString
                            ? `/scholarships?${queryString}`
                            : '/scholarships';

                    console.log(
                        'Fetching URL:',
                        url,
                    );

                    const response =
                        await api.get(
                            url,
                            {
                                signal:
                                    controller.signal,
                            },
                        );

                    console.log(
                        'Response:',
                        response.data,
                    );

                    const {
                        items,
                        total,
                    } =
                        parseListResponse(
                            response.data,
                        );

                    if (
                        !Array.isArray(
                            items,
                        )
                    ) {
                        console.error(
                            'Unexpected scholarships payload:',
                            response.data,
                        );

                        setScholarships(
                            [],
                        );

                        setTotalCount(
                            0,
                        );

                        setError(
                            'Formato de datos incorrecto',
                        );

                        return;
                    }

                    setScholarships(
                        items,
                    );

                    setTotalCount(
                        total,
                    );

                    setError(
                        null,
                    );
                } catch (err) {
                    if (
                        err?.name ===
                            'CanceledError' ||
                        err?.code ===
                            'ERR_CANCELED'
                    ) {
                        return;
                    }

                    console.error(
                        'Error conectando al backend -> ',
                        err,
                    );

                    const errorMessage =
                        err.response
                            ?.data
                            ?.message ||
                        ERROR_MESSAGES.NETWORK_ERROR;

                    setError(
                        errorMessage,
                    );

                    setScholarships(
                        [],
                    );
                } finally {
                    setLoading(
                        false,
                    );
                }
            };

        fetchScholarships();

        return () =>
            controller.abort();
    }, [
        filterKey,
        buildQueryParams,
        parseListResponse,
    ]);

    /*
     * -------------------------------------------------
     * ABRIR BECA AUTOMÁTICAMENTE
     * -------------------------------------------------
     *
     * Esto es lo nuevo.
     *
     * Flujo:
     *
     * Home
     *   ↓
     * Actividad reciente
     *   ↓
     * Ver más
     *   ↓
     * /becas
     *   ↓
     * Busca el ID
     *   ↓
     * Abre el mismo modal que las demás tarjetas
     */
    useEffect(() => {
        if (
            !autoOpenScholarshipId ||
            loading ||
            scholarships.length === 0 ||
            autoOpenedRef.current
        ) {
            return;
        }

        const scholarshipToOpen =
            scholarships.find(
                (scholarship) =>
                    String(
                        scholarship.id,
                    ) ===
                    String(
                        autoOpenScholarshipId,
                    ),
            );

        /*
         * Si la beca todavía no está dentro de
         * la lista cargada, no hacemos nada.
         *
         * ScholarshipsPage debe mandarnos el
         * filtro/búsqueda correspondiente.
         */
        if (!scholarshipToOpen) {
            return;
        }

        /*
         * Marcamos primero como abierta para
         * impedir que otro render vuelva a abrirla.
         */
        autoOpenedRef.current =
            true;

        /*
         * Usamos EXACTAMENTE el mismo handleApply
         * que ya usa tu sistema.
         */
        handleApply(
            scholarshipToOpen,
        );
    }, [
        autoOpenScholarshipId,
        scholarships,
        loading,
        handleApply,
    ]);

    /*
     * Si llega otro ID desde Actividad reciente,
     * permitimos abrir esa nueva beca.
     */
    useEffect(() => {
        autoOpenedRef.current =
            false;
    }, [
        autoOpenScholarshipId,
    ]);

    /*
     * -------------------------------------------------
     * CARGAR MÁS
     * -------------------------------------------------
     */
    const loadMore = async () => {
        try {
            setLoadingMore(
                true,
            );

            const newOffset =
                currentOffset +
                (filters?.limit ||
                    9);

            const queryString =
                buildQueryParams(
                    newOffset,
                );

            const url =
                `/scholarships?${queryString}`;

            const response =
                await api.get(
                    url,
                );

            const {
                items,
                total,
            } =
                parseListResponse(
                    response.data,
                );

            if (
                !Array.isArray(
                    items,
                )
            ) {
                console.error(
                    'Unexpected scholarships payload (loadMore):',
                    response.data,
                );

                return;
            }

            setScholarships(
                (prev) => [
                    ...prev,
                    ...items,
                ],
            );

            setCurrentOffset(
                newOffset,
            );

            setTotalCount(
                total,
            );
        } catch (err) {
            console.error(
                'Error loading more scholarships -> ',
                err,
            );
        } finally {
            setLoadingMore(
                false,
            );
        }
    };

    const hasMore =
        scholarships.length <
        totalCount;

    /*
     * -------------------------------------------------
     * CARGANDO
     * -------------------------------------------------
     */
    if (
        loading &&
        scholarships.length === 0
    ) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="text-center">
                    <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-b-2 border-blue-900"></div>

                    <p className="text-gray-800">
                        Cargando becas...
                    </p>
                </div>
            </div>
        );
    }

    /*
     * -------------------------------------------------
     * ERROR
     * -------------------------------------------------
     */
    if (error) {
        return (
            <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
                <FontAwesomeIcon
                    icon="fa-solid fa-exclamation-triangle"
                    className="mb-3 text-3xl text-red-500"
                />

                <p className="mb-2 font-semibold text-red-700">
                    {
                        ERROR_MESSAGES.LOAD_ERROR
                    }
                </p>

                <p className="text-sm text-red-600">
                    {error}
                </p>
            </div>
        );
    }

    /*
     * -------------------------------------------------
     * CONTENIDO
     * -------------------------------------------------
     */
    return (
        <>
            <div className="mb-4 text-sm text-gray-800">
                Mostrando{' '}
                {scholarships.length}{' '}
                de {totalCount}{' '}
                becas
            </div>

            <div
                className={
                    viewType ===
                    'grid'
                        ? 'grid grid-cols-1 gap-4 md:grid-cols-3'
                        : 'space-y-4'
                }
            >
                {scholarships.length >
                0 ? (
                    scholarships.map(
                        (
                            scholarship,
                        ) => (
                            <ScholarshipCard
                                key={
                                    scholarship.id
                                }
                                scholarship={
                                    scholarship
                                }
                                onApply={
                                    handleApply
                                }
                            />
                        ),
                    )
                ) : (
                    <div className="col-span-full py-8 text-center text-gray-500">
                        No se encontraron
                        becas con los
                        filtros
                        seleccionados
                    </div>
                )}
            </div>

            {hasMore && (
                <div className="mt-8 flex justify-center">
                    <button
                        type="button"
                        onClick={
                            loadMore
                        }
                        disabled={
                            loadingMore
                        }
                        className="rounded-lg bg-primary-slate px-6 py-3 font-semibold text-white transition-all hover:bg-primary-slate2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loadingMore ? (
                            <>
                                <FontAwesomeIcon
                                    icon="fa-solid fa-spinner"
                                    className="mr-2 animate-spin"
                                />

                                Cargando...
                            </>
                        ) : (
                            <>
                                <FontAwesomeIcon
                                    icon="fa-solid fa-chevron-down"
                                    className="mr-2"
                                />

                                Cargar más
                                becas
                            </>
                        )}
                    </button>
                </div>
            )}
        </>
    );
};

ScholarshipsList.propTypes = {
    viewType:
        PropTypes.oneOf([
            'list',
            'grid',
        ]),

    filters:
        PropTypes.object,

    handleApply:
        PropTypes.func
            .isRequired,

    /*
     * NUEVO:
     * ID que llega desde Actividad reciente.
     */
    autoOpenScholarshipId:
        PropTypes.oneOfType([
            PropTypes.string,
            PropTypes.number,
        ]),
};