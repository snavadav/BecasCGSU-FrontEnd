import { useState, useEffect } from "react";
import { StatCard } from "../../components/StatCard";
import { Modal } from "../../components/Modal";
import { FormField } from "../../components/FormField";
import { ProgressBar } from "../../components/ProgressBar";
import { ActivityCard } from "../../components/ActivityCard";
import api from "../../api/axios";
import { useAuth } from "../../context/useAuth";
import { useTotalVisits } from "../../hooks/useTotalVisits";

// Etiquetas en español para los estados que maneja el backend
const STATUS_LABELS = {
  active: "Activa",
  draft: "Borrador",
  closed: "Cerrada",
  archived: "Archivada",
};

const getSemesterStart = (date = new Date()) => {
  const year = date.getFullYear();
  const isFirstHalf = date.getMonth() < 6; // Ene(0)-Jun(5)
  return isFirstHalf ? new Date(year, 0, 1) : new Date(year, 6, 1);
};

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
  return date.toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" });
};

const SUPPORT_TYPE_OPTIONS = [
  { value: "Monetaria", label: "Monetaria" },
  { value: "Alimentaria", label: "Alimentaria" },
  { value: "Otros", label: "Otros" },
];

const FREQUENCY_OPTIONS = [
  { value: "Bimestral", label: "Bimestral" },
  { value: "Trimestral", label: "Trimestral" },
  { value: "Cuatrimestral", label: "Cuatrimestral" },
  { value: "Semestral", label: "Semestral" },
  { value: "Anual", label: "Anual" },
  { value: "Otros", label: "Otros" },
];

const PREDEFINED_FREQUENCIES = [
  "Bimestral",
  "Trimestral",
  "Cuatrimestral",
  "Semestral",
  "Anual",
];

// Componente AdminPage
export default function AdminPage({ campusOnly = false }) {
  const { user } = useAuth();
  const totalVisits = useTotalVisits();
  const readOnly = campusOnly && user?.role === "reviewer";
  const [activeSection, setActiveSection] = useState("overview");
  const [scholarships, setScholarships] = useState([]);
  const [centers, setCenters] = useState([]);
  const [users, setUsers] = useState([]);
  const [modalType, setModalType] = useState(null);
  const [selectedScholarship, setSelectedScholarship] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);
  const [selectedCenterId, setSelectedCenterId] = useState("");

  const summaryScholarships = selectedCenterId
    ? scholarships.filter(
        (scholarship) =>
          String(scholarship.university_center_id) ===
          String(selectedCenterId),
      )
    : scholarships;

  const activeScholarshipsCount = summaryScholarships.filter(
    (scholarship) => scholarship.status === "active",
  ).length;

  const selectedCenter = centers.find(
    (center) => String(center.id) === String(selectedCenterId),
  );

  // --- CARGA DE DATOS DESDE LA API ---

const loadScholarships = async () => {
  try {
    const { data } = await api.get("/scholarships");
    const filtered = campusOnly
      ? data.filter(
          (s) => String(s.university_center_id) === String(user?.campus),
        )
      : data;
    setScholarships(filtered);
  } catch (error) {
    console.error(error);
    alert("No se pudieron cargar las becas");
  }
};

  const loadUsers = async () => {
    try {
      const { data } = await api.get("/admin/users");
      setUsers(data.data);
    } catch (error) {
      console.error(error);
      alert("No se pudieron cargar los usuarios");
    }
  };

  useEffect(() => {
    loadScholarships();
    if (!campusOnly) loadUsers();
    api
      .get("/university-centers")
      .then((r) => setCenters(r.data))
      .catch(console.error);
  // La carga inicial se ejecuta una sola vez; el proveedor de autenticación ya resolvió el usuario.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (campusOnly && user?.campus) setSelectedCenterId(user.campus);
  }, [campusOnly, user?.campus]);

  // --- MODALES ---

  const openModal = (type, scholarship = null) => {
    setModalType(type);
    setSelectedScholarship(scholarship);

    if (scholarship) {
      const storedFrequency = scholarship.frequency ?? "";
      const isPredefinedFrequency =
        PREDEFINED_FREQUENCIES.includes(storedFrequency);

      setFormData({
        title: scholarship.title ?? "",
        description: scholarship.description ?? "",
        university_center_id: scholarship.university_center_id ?? "",
        requirements: Array.isArray(scholarship.requirements)
          ? scholarship.requirements.join("\n")
          : (scholarship.requirements ?? ""),
        monto: scholarship.monto ?? "",
        duracion: scholarship.duracion ?? "",
        target_audience: scholarship.target_audience ?? "",
        frequency: isPredefinedFrequency
          ? storedFrequency
          : storedFrequency
            ? "Otros"
            : "",
        frequency_other:
          storedFrequency && !isPredefinedFrequency
            ? storedFrequency
            : "",
        support_type: ["Monetaria","Alimentaria"].includes(scholarship.support_type ?? "")
          ? scholarship.support_type
          : (scholarship.support_type ? "Otros" : ""),
        support_type_other:
          scholarship.support_type &&
          !["Monetaria","Alimentaria"].includes(scholarship.support_type)
            ? scholarship.support_type
            : "",
        contact: scholarship.contact ?? "",
        url: scholarship.url ?? "",
        application_start_date:
          scholarship.application_start_date?.slice(0, 10) ?? "",
        application_end_date:
          scholarship.application_end_date?.slice(0, 10) ?? "",
        status: scholarship.status ?? "active",
      });
    } else {
      setFormData({
        title: "",
        description: "",
        university_center_id: campusOnly ? user?.campus ?? "" : "",
        requirements: "",
        monto: "",
        duracion: "",
        target_audience: "",
        frequency: "",
        frequency_other: "",
        support_type: "",
        support_type_other: "",
        contact: "",
        url: "",
        application_start_date: "",
        application_end_date: "",
        status: "active",
      });
    }
  };

const openUserModal = (type, user = null) => {
    setModalType(type);
    setSelectedUser(user);
    setFormData(
      user ? {
        full_name: user.full_name ?? "",
        email: user.email ?? "",
        role: user.role ?? "reviewer",
        campus: user.campus ?? "",
        is_active: user.is_active !== false,
      } : {
        full_name: "",
        email: "",
        password: "",
        role: "reviewer",
        campus: "",
        is_active: true,
      },
    );
  };

  const closeModal = () => {
    setModalType(null);
    setSelectedScholarship(null);
    setSelectedUser(null);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((currentData) => {
      const updatedData = {
        ...currentData,
        [name]: value,
      };

      if (name === "frequency" && value !== "Otros") {
        updatedData.frequency_other = "";
      }

      if (name === "support_type" && value !== "Otros") {
        updatedData.support_type_other = "";
      }

      return updatedData;
    });
  };

  // --- GUARDAR (crear / editar) ---

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Becas: contra la API real
    if (modalType === "create" || modalType === "edit") {
      setSaving(true);
      try {
const payload = {
          title: formData.title,
          description: formData.description,
          university_center_id: formData.university_center_id,
          requirements: formData.requirements
            .split("\n")
            .map((r) => r.trim())
            .filter(Boolean),
          monto: formData.monto !== "" ? Number(formData.monto) : null,
          duracion: formData.duracion || null,
          target_audience: formData.target_audience || null,
          frequency:
            formData.frequency === "Otros"
              ? formData.frequency_other?.trim() || null
              : formData.frequency || null,
          support_type:
            formData.support_type === "Otros"
              ? formData.support_type_other?.trim() || null
              : formData.support_type || null,
          contact: formData.contact || null,
          url: formData.url || null,
          application_start_date: new Date(
            formData.application_start_date,
          ).toISOString(),
          application_end_date: new Date(
            formData.application_end_date,
          ).toISOString(),
          status: formData.status,
        };

        if (modalType === "create") {
          await api.post("/scholarships", payload);
        } else {
          await api.put(`/scholarships/${selectedScholarship.id}`, payload);
        }
        await loadScholarships();
        closeModal();
      } catch (error) {
        console.error(error);
        alert(error.response?.data?.detail ?? "Error al guardar la beca");
      } finally {
        setSaving(false);
      }
      return;
    }

    if (modalType === "createUser" || modalType === "editUser") {
      setSaving(true);
      try {
        const payload = {
          full_name: formData.full_name,
          role: formData.role,
          campus: formData.role === "admin" ? null : formData.campus,

          is_active: formData.is_active === true || formData.is_active === "true"
        };
        if (modalType === "createUser") {
          await api.post("/admin/users", { ...payload, email: formData.email, password: formData.password });
        } else {
          await api.put(`/admin/users/${selectedUser.id}`, {
            ...payload,
            is_active: formData.is_active === 'true' || formData.is_active === true,
          });
        }
        await loadUsers();
        closeModal();
      } catch (error) {
        alert(error.response?.data?.detail ?? "Error al guardar el usuario");
      } finally {
        setSaving(false);
      }
    }
  };

  // --- ELIMINAR BECA ---

  const handleDeleteScholarship = async (scholarship) => {
    if (
      !window.confirm(
        `¿Eliminar la beca "${scholarship.title}"? Esta acción no se puede deshacer.`,
      )
    )
      return;
    try {
      await api.delete(`/scholarships/${scholarship.id}`);
      await loadScholarships();
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.detail ?? "Error al eliminar la beca");
    }
  };

  const getRoleColor = (rol) => {
    const colors = {
      admin: "bg-red-500",
      campus_admin: "bg-blue-500",
      reviewer: "bg-purple-500",
    };
    return colors[rol] || "bg-gray-500";
  };

  const getStatusColor = (status) => {
  const colors = {
    active: "bg-primary-mint",
    closed: "bg-red-500",
    draft: "bg-gray-500",
    archived: "bg-gray-500",
  };
  return colors[status] || "bg-gray-500";
  };

  const handleToggleUserStatus = async (managedUser) => {
    const nextStatus = managedUser.is_active === false;
    const action = nextStatus ? "activar" : "desactivar";
    if (!window.confirm(`¿Deseas ${action} la cuenta de ${managedUser.full_name || managedUser.email}?`)) return;

    try {
      await api.put(`/admin/users/${managedUser.id}`, { is_active: nextStatus });
      await loadUsers();
    } catch (error) {
      alert(error.response?.data?.detail ?? `No se pudo ${action} la cuenta`);
    }
  };

  const roleLabel = (role) => ({
    admin: "Administrador",
    campus_admin: "Subadministrador",
    reviewer: "Revisor",
    student: "Estudiante",
  }[role] ?? role);

  const handleDeleteUser = async (userToDelete) => {
    if (!window.confirm(`¿Deseas eliminar permanentemente al usuario "${userToDelete.full_name || userToDelete.email}"? Esta acción no se puede deshacer.`)) return;

    try {
      await api.delete(`/admin/users/${userToDelete.id}`);
      alert("Usuario eliminado correctamente");
      await loadUsers();
    } catch (error) {
      alert(error.response?.data?.detail ?? "No se pudo eliminar el usuario");
    }
  };

  return (
    <>
      <section className="bg-primary-purple text-white rounded-lg px-8 py-16 md:px-16 mb-8 text-center">
        <p className="mb-3 text-lg font-semibold text-white">
          Hola, {user?.full_name?.trim() || "Administrador"}
        </p>
        <h1 className="text-4xl font-bold mb-2 text-white">
          Panel de Administración
        </h1>
        <p className="text-lg opacity-90">
          {campusOnly ? "Gestión de becas de tu centro universitario" : "Gestión integral del sistema de becas"}
        </p>
      </section>

      <nav className="flex gap-4 mb-8 overflow-x-auto pb-2">
        <button
          onClick={() => setActiveSection("overview")}
          className={`px-6 py-3 rounded-lg font-semibold whitespace-nowrap transition-all ${
            activeSection === "overview"
              ? "bg-primary-purple text-white"
              : "bg-white border border-gray-300 hover:bg-gray-50"
          }`}
        >
          Resumen
        </button>
        <button
          onClick={() => setActiveSection("scholarships")}
          className={`px-6 py-3 rounded-lg font-semibold whitespace-nowrap transition-all ${
            activeSection === "scholarships"
              ? "bg-primary-purple text-white"
              : "bg-white border border-gray-300 hover:bg-gray-50"
          }`}
        >
          Gestión de Becas
        </button>
        {!campusOnly && (
          <button
            onClick={() => setActiveSection("users")}
            className={`px-6 py-3 rounded-lg font-semibold whitespace-nowrap transition-all ${
              activeSection === "users"
                ? "bg-primary-purple text-white"
                : "bg-white border border-gray-300 hover:bg-gray-50"
            }`}
          >
            Usuarios
          </button>
        )}
      </nav>

      {activeSection === "overview" && (
        <div>
          <div className="mb-6 flex flex-col items-start gap-2">
            <label
              htmlFor="summary-center"
              className="text-sm font-semibold text-primary-slate"
            >
              Centro Universitario
            </label>

          <div className="relative w-full max-w-md">
            <select
              id="summary-center"
              value={selectedCenterId}
              onChange={(event) => setSelectedCenterId(event.target.value)}
              disabled={campusOnly}
              className="w-full cursor-pointer appearance-none rounded-lg border border-gray-400 bg-white py-3 pl-4 pr-10 font-semibold text-primary-slate shadow-sm transition-all hover:border-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              {!campusOnly && <option value="">Todos los centros universitarios</option>}
              {centers.map((center) => (
                <option key={center.id} value={center.id}>
                  {center.acronym ? `${center.acronym} — ${center.name}` : center.name}
                </option>
              ))}
            </select>

            <i className="fas fa-chevron-down pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-600"></i>
          </div>

            <p className="text-sm text-gray-500">
              {selectedCenter
                ? `Mostrando el resumen de ${selectedCenter.name}.`
                : "Mostrando información de todos los centros universitarios."}
            </p>
          </div>

          <section className="mb-8">
            {!campusOnly && (
              <div className="mb-4">
                <h2 className="text-2xl font-bold text-primary-purple">
                  Indicadores del portal
                </h2>
                <p className="text-sm text-gray-500">
                  Resumen de estadísticas disponibles para administración.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
              {!campusOnly && (
                <>
                  <StatCard icon="fas fa-award" color="brand-slate" number="127" label="Becas Activas" />
                  <StatCard icon="fas fa-users" color="brand-cyan2" number="3,542" label="Estudiantes Beneficiados" />
                  <StatCard icon="fas fa-dollar-sign" color="accent-magenta" number="45" isMoney label="Monto Total Otorgado" />
                  <StatCard icon="fas fa-handshake" color="brand-slate2" number="23" label="Instituciones Aliadas" />
                  <StatCard icon="fas fa-users" color="brand-slate" number={totalVisits ?? "..."} label="Consultas Totales" />
                </>
              )}

              <StatCard
                icon="fas fa-award"
                number={String(activeScholarshipsCount)}
                label="Total de Becas Activas"
              />
              <StatCard
                icon="fas fa-file-alt"
                number="—"
                label="Solicitudes Dictaminadas"
              />
              <button
                type="button"
                onClick={() => setModalType("awardedByCenter")}
                className="text-left rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-purple focus:ring-offset-2 transition-transform hover:-translate-y-0.5"
                aria-label="Ver becas otorgadas por centro universitario"
              >
              <StatCard
                icon="fas fa-check-circle"
                number="—"
                label="Becas Otorgadas"
              />
              </button>
              <StatCard
                icon="fas fa-dollar-sign"
                number="—"
                label="Presupuesto Ejercido"
              />
            </div>
          </section>

                {(() => {
          const activityList = [...summaryScholarships]
            .filter((s) => s.created_at)
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
          const topActivity = activityList.slice(0, 5);

          return (
            <section className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-primary-purple">
                  Actividad reciente{campusOnly ? " de tu centro" : ""}
                </h3>
                {activityList.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setModalType("activityHistory")}
                    className="text-sm font-semibold text-primary-purple hover:underline"
                  >
                    Ver todo
                  </button>
                )}
              </div>

              <div className="space-y-3">
                {topActivity.length === 0 && (
                  <p className="text-gray-500">Aún no hay becas registradas.</p>
                )}
                {topActivity.map((scholarship) => (
                  <ActivityCard
                    key={scholarship.id}
                    icon="fa-plus-circle"
                    iconColor="green-500"
                    borderColor="green-500"
                    title={`Nueva beca: ${scholarship.title}`}
                    description={`${
                      scholarship.university_centers?.acronym ??
                      scholarship.university_centers?.name ??
                      "Sin centro"
                    } · ${formatRelativeTime(scholarship.created_at)}`}
                  />
                ))}
              </div>
            </section>
          );
        })()}

          {/*
          
           Apartados de solicitudes por estado y actividad
           En caso de ser necesario 
           hola papus :)

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-xl font-bold text-primary-purple mb-4">
                  Solicitudes por Estado
                </h3>

                <div className="space-y-4">
                  <ProgressBar
                    label="En Proceso"
                    value={0}
                    total={1}
                    color="blue"
                  />
                  <ProgressBar
                    label="Aprobadas"
                    value={0}
                    total={1}
                    color="green"
                  />
                  <ProgressBar
                    label="Rechazadas"
                    value={0}
                    total={1}
                    color="red"
                  />
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-xl font-bold text-primary-purple mb-4">
                  Actividad Reciente
                </h3>

                <div className="space-y-4">
                  <ActivityCard
                    icon="fa-info-circle"
                    iconColor="blue-500"
                    borderColor="blue-500"
                    title="Sin actividad registrada"
                    description="La actividad aparecerá cuando se conecten las solicitudes"
                    variant="info"
                  />
                </div>
              </div>
            </div>
          */}
        </div>
      )}

      {activeSection === "scholarships" && (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="bg-primary-purple text-white px-6 py-4 flex justify-between items-center">
            <h3 className="text-xl font-bold text-white">Gestión de Becas</h3>
            {!readOnly && (
              <button
                onClick={() => openModal("create")}
                className="px-4 py-2 bg-primary-mint rounded-lg font-semibold hover:bg-primary-cyan transition-all"
              >
                Nueva Beca
              </button>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left font-semibold">
                    Nombre de la Beca
                  </th>
                  <th className="px-6 py-4 text-left font-semibold">Centro</th>
                  <th className="px-6 py-4 text-left font-semibold">Tipo</th>
                  <th className="px-6 py-4 text-left font-semibold">Monto por beneficiario</th>
                  <th className="px-6 py-4 text-left font-semibold">Estado</th>
                  <th className="px-6 py-4 text-left font-semibold">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {scholarships.length === 0 && (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-6 py-8 text-center text-gray-500"
                    >
                      Aún no hay becas registradas. Crea la primera con "Nueva
                      Beca".
                    </td>
                  </tr>
                )}
                {scholarships.map((s) => (
                  <tr
                    key={s.id}
                    className="border-b border-gray-200 hover:bg-gray-50"
                  >
                    <td className="px-6 py-4">{s.title}</td>
                    <td className="px-6 py-4">
                      {s.university_centers?.acronym ??
                        s.university_centers?.name ??
                        "—"}
                    </td>
                    <td className="px-6 py-4">
                      {s.support_type || "—"}
                    </td>
                    <td className="px-6 py-4">
                      {s.monto != null
                        ? `$${Number(s.monto).toLocaleString()}`
                        : "—"}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 ${getStatusColor(s.status)} text-white rounded-full text-xs font-semibold`}>
                        {STATUS_LABELS[s.status] ?? s.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openModal("view", s)}
                          className="px-3 py-1 bg-primary-cyan text-white rounded text-sm font-semibold"
                        >
                          Ver
                        </button>
                        {!readOnly && (
                          <>
                            <button
                              onClick={() => openModal("edit", s)}
                              className="px-3 py-1 bg-primary-purple text-white rounded text-sm font-semibold"
                            >
                              Editar
                            </button>
                            <button
                              onClick={() => handleDeleteScholarship(s)}
                              className="px-3 py-1 bg-primary-pink text-white rounded text-sm font-semibold"
                            >
                              Eliminar
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        isOpen={modalType === "view"}
        onClose={closeModal}
        title="Detalles de la Beca"
      >
        {selectedScholarship && (
          <div className="space-y-4">
              <div className="mb-4">
                <h2 className="text-2xl font-bold text-primary-slate mb-2">
                  {selectedScholarship.title}
                </h2>
                <p className="text-gray-500">
                  {selectedScholarship.university_centers?.name ?? ""}
                </p>
              </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-green-50 p-4 rounded-lg border-l-4 border-primary-mint">
                <div className="text-xs text-gray-700 mb-1">
                  Monto por beneficiario
                </div>
                <div className="text-2xl font-bold text-primary-mint">
                  {selectedScholarship.monto != null
                    ? `$${Number(selectedScholarship.monto).toLocaleString()}`
                    : "—"}
                </div>
              </div>
              <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-primary-cyan">
                <div className="text-xs text-gray-700 mb-1">Estado</div>
                  <span className={`px-3 py-1 ${getStatusColor(selectedScholarship.status)} text-white rounded-full text-xs font-semibold`}>
                    {STATUS_LABELS[selectedScholarship.status] ?? selectedScholarship.status}
                  </span>
              </div>
            </div>

              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-xs text-gray-500 mb-1">Duración</div>
                <div className="font-semibold">
                  {selectedScholarship.duracion ?? "—"}
                </div>
              </div>

            <div className="bg-purple-50 p-4 rounded-lg border-l-4 border-primary-purple">
              <div className="text-sm font-semibold text-gray-700 mb-2">
                Descripción
              </div>
              <p className="text-gray-700">{selectedScholarship.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-xs text-gray-500 mb-1">A quién va dirigido</div>
                <div className="text-sm text-gray-800">
                  {selectedScholarship.target_audience || "—"}
                </div>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-xs text-gray-500 mb-1">Periodicidad</div>
                <div className="text-sm text-gray-800">
                  {selectedScholarship.frequency || "—"}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-xs text-gray-500 mb-1">Tipo de apoyo</div>
                <div className="text-sm text-gray-800">
                  {selectedScholarship.support_type || "—"}
                </div>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-xs text-gray-500 mb-1">Contacto</div>
                <div className="text-sm text-gray-800">
                  {selectedScholarship.contact || "—"}
                </div>
              </div>
            </div>

            {selectedScholarship.url && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-xs text-gray-500 mb-1">Link</div>
                <a
                  href={selectedScholarship.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-primary-purple underline"
                >
                  {selectedScholarship.url}
                </a>
              </div>
            )}

            <div className="bg-yellow-50 p-4 rounded-lg border-l-4 border-primary-cyan">
              <div className="text-sm font-semibold text-gray-700 mb-2">
                Requisitos
              </div>

                    

              {Array.isArray(selectedScholarship.requirements) &&
              selectedScholarship.requirements.length > 0 ? (
                <ul className="list-disc list-inside text-gray-700">
                  {selectedScholarship.requirements.map((req, i) => (
                    <li key={i}>{req}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-700">Sin requisitos registrados</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-xs text-gray-500 mb-1">
                  Inicio de convocatoria
                </div>
                <div className="font-semibold">
                  {selectedScholarship.application_start_date
                    ? new Date(
                        selectedScholarship.application_start_date,
                      ).toLocaleDateString("es-MX")
                    : "—"}
                </div>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-xs text-gray-500 mb-1">
                  Cierre de convocatoria
                </div>
                <div className="font-semibold">
                  {selectedScholarship.application_end_date
                    ? new Date(
                        selectedScholarship.application_end_date,
                      ).toLocaleDateString("es-MX")
                    : "—"}
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={modalType === "activityHistory"}
        onClose={closeModal}
        title="Historial de becas del semestre"
      >
        <div className="space-y-3">
          {(() => {
            const semesterStart = getSemesterStart();
            const fullHistory = [...summaryScholarships]
              .filter((s) => s.created_at && new Date(s.created_at) >= semesterStart)
              .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

            if (fullHistory.length === 0) {
              return (
                <p className="text-gray-500">
                  No hay becas registradas en este semestre.
                </p>
              );
            }

            return fullHistory.map((scholarship) => (
              <ActivityCard
                key={scholarship.id}
                icon="fa-plus-circle"
                iconColor="green-500"
                borderColor="green-500"
                title={`Nueva beca: ${scholarship.title}`}
                description={`${
                  scholarship.university_centers?.acronym ??
                  scholarship.university_centers?.name ??
                  "Sin centro"
                } · ${new Date(scholarship.created_at).toLocaleString("es-MX")}`}
              />
            ));
          })()}
        </div>
      </Modal>

      <Modal
        isOpen={modalType === "create" || modalType === "edit"}
        onClose={closeModal}
        title={modalType === "create" ? "Nueva Beca" : "Editar Beca"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField
            label="Nombre de la Beca"
            name="title"
            value={formData.title || ""}
            onChange={handleChange}
            placeholder="Ej. Beca de apoyo para manutención 2026"
          />

          <FormField
            label="Centro Universitario"
            name="university_center_id"
            type="select"
            value={formData.university_center_id || ""}
            onChange={handleChange}
            disabled={campusOnly}
            helperText={campusOnly ? "El centro se asigna desde tu cuenta y no se puede cambiar." : undefined}
            options={centers.map((center) => ({
              value: center.id,
              label: center.acronym
                ? `${center.acronym} — ${center.name}`
                : center.name,
            }))}
          />

          <FormField
            label="Monto por beneficiario"
            name="monto"
            type="number"
            step="0.01"
            value={formData.monto ?? ""}
            onChange={handleChange}
            placeholder="Ej. 5000 $"
            helperText="Ingresa el monto que recibirá cada persona beneficiaria."
          />

          <FormField
            label="Descripción"
            name="description"
            type="textarea"
            value={formData.description || ""}
            onChange={handleChange}
            placeholder="Ej. Apoyo económico dirigido a estudiantes con necesidad económica para continuar sus estudios."
          />

          <FormField
            label="Requisitos"
            name="requirements"
            type="textarea"
            value={formData.requirements || ""}
            onChange={handleChange}
            placeholder={"Ej. Ser estudiante activo\nContar con promedio mínimo de 80\nPresentar comprobante de ingresos"}
            helperText="Escribe un requisito por cada renglón."
          />

          <FormField
            label="Duración"
            name="duracion"
            value={formData.duracion || ""}
            onChange={handleChange}
            placeholder="Ej. 6 meses"
          />

          <FormField
            label="A quién va dirigido"
            name="target_audience"
            type="textarea"
            value={formData.target_audience || ""}
            onChange={handleChange}
            placeholder="Ej. Estudiantes de licenciatura inscritos en el calendario vigente."
          />

          <FormField
            label="Periodicidad"
            name="frequency"
            type="select"
            value={formData.frequency || ""}
            onChange={handleChange}
            options={FREQUENCY_OPTIONS}
          />

          {formData.frequency === "Otros" && (
            <FormField
              label="Otra periodicidad"
              name="frequency_other"
              value={formData.frequency_other || ""}
              onChange={handleChange}
              placeholder="Ej. Mensual"
              helperText="Especifica la periodicidad que no aparece en la lista."
            />
          )}

          <FormField
            label="Tipo de apoyo"
            name="support_type"
            type="select"
            value={formData.support_type || ""}
            onChange={handleChange}
            options={SUPPORT_TYPE_OPTIONS}
          />

          {formData.support_type === "Otros" && (
            <FormField
              label="Otro tipo de apoyo"
              name="support_type_other"
              value={formData.support_type_other || ""}
              onChange={handleChange}
              placeholder="Ej. Transporte, Hospedaje, Material escolar"
            />
          )}

          <FormField
            label="Contacto"
            name="contact"
            value={formData.contact || ""}
            onChange={handleChange}
            placeholder="Ej. becas@cucei.udg.mx o 33 1234 5678"
          />

          <FormField
            label="Link"
            name="url"
            type="url"
            value={formData.url || ""}
            onChange={handleChange}
            placeholder="Ej. https://www.udg.mx/becas/convocatoria"
          />

          <FormField
            label="Inicio de convocatoria"
            name="application_start_date"
            type="date"
            value={formData.application_start_date || ""}
            onChange={handleChange}
          />

          <FormField
            label="Cierre de convocatoria"
            name="application_end_date"
            type="date"
            value={formData.application_end_date || ""}
            onChange={handleChange}
          />

          <FormField
            label="Estado"
            name="status"
            type="select"
            value={formData.status || "active"}
            onChange={handleChange}
            options={[
              { value: "active", label: "Activa" },
              { value: "draft", label: "Borrador" },
              { value: "closed", label: "Cerrada" },
              { value: "archived", label: "Archivada" },
            ]}
          />

          <div className="flex gap-3 mt-6">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 px-4 py-2 bg-primary-purple text-white rounded-lg font-semibold hover:bg-primary-pink disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {saving
                ? "Guardando..."
                : modalType === "create"
                  ? "Crear"
                  : "Guardar"}
            </button>

            <button
              type="button"
              onClick={closeModal}
              disabled={saving}
              className="flex-1 px-4 py-2 bg-gray-300 text-gray-900 rounded-lg font-semibold hover:bg-gray-400 disabled:opacity-60"
            >
              Cancelar
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={modalType === "awardedByCenter"}
        onClose={closeModal}
        title="Becas otorgadas por centro universitario"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Este apartado mostrará la cantidad de becas otorgadas que reporte
            cada centro universitario.
          </p>

          {centers.length === 0 ? (
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-center text-gray-500">
              No hay centros universitarios disponibles.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700">
                      Centro universitario
                    </th>
                    <th className="px-4 py-3 text-center font-semibold text-gray-700">
                      Becas otorgadas
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {centers.map((center) => (
                    <tr
                      key={center.id}
                      className="border-b border-gray-200 last:border-b-0"
                    >
                      <td className="px-4 py-3">
                        <div className="font-semibold text-primary-slate">
                          {center.acronym || "Sin siglas"}
                        </div>
                        <div className="text-sm text-gray-600">
                          {center.name}
                        </div>
                      </td>

                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex min-w-12 items-center justify-center rounded-full bg-primary-purple px-3 py-1 text-sm font-bold text-white">
                          —
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">
            Los valores aparecerán cuando el backend permita que cada centro
            universitario registre la cantidad de becas otorgadas.
          </div>

          <button
            type="button"
            onClick={closeModal}
            className="w-full rounded-lg bg-primary-purple px-4 py-2 font-semibold text-white transition-colors hover:bg-primary-pink"
          >
            Cerrar
          </button>
        </div>
      </Modal>

      {activeSection === "users" && (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="bg-primary-purple text-white px-6 py-4 flex justify-between items-center">
            <h3 className="text-xl font-bold text-white">
              Gestión de Usuarios
            </h3>
            <button
              onClick={() => openUserModal("createUser")}
              className="px-4 py-2 bg-primary-mint rounded-lg font-semibold hover:bg-primary-cyan transition-all"
            >
              Nuevo Usuario
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left font-semibold">Usuario</th>
                  <th className="px-6 py-4 text-left font-semibold">Email</th>
                  <th className="px-6 py-4 text-left font-semibold">Rol</th>
                  <th className="px-6 py-4 text-left font-semibold">Estado</th>
                  <th className="px-6 py-4 text-left font-semibold">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-gray-200 hover:bg-gray-50"
                  >
                    <td className="px-6 py-4">
                      <div className="font-semibold">{user.full_name || "Sin nombre"}</div>
                      <div className="text-sm text-gray-700">
                        {centers.find((center) => String(center.id) === String(user.campus))?.acronym || "Sin centro asignado"}
                      </div>
                    </td>
                    <td className="px-6 py-4">{user.email}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 ${getRoleColor(user.role)} text-white rounded-full text-xs font-semibold`}
                      >
                        {roleLabel(user.role)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 ${user.is_active !== false ? "bg-green-500" : "bg-gray-500"} text-white rounded-full text-xs font-semibold`}>
                        {user.is_active !== false ? "Activo" : "Inactivo"}
                      </span>
                    </td>
<td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openUserModal("viewUser", user)}
                          className="px-3 py-1 bg-primary-cyan text-white rounded text-sm font-semibold"
                        >
                          Ver
                        </button>
                        <button
                          onClick={() => openUserModal("editUser", user)}
                          className="px-3 py-1 bg-primary-purple text-white rounded text-sm font-semibold"
                        >
                          Modificar
                        </button>
                        {user.role !== "admin" && (
                          <button
                            onClick={() => handleDeleteUser(user)}
                            className="px-3 py-1 bg-red-600 rounded text-sm font-semibold text-white hover:bg-red-700"
                          >
                            Eliminar
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        isOpen={modalType === "viewUser"}
        onClose={closeModal}
        title="Detalles del Usuario"
      >
        {selectedUser && (
          <div className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h2 className="text-2xl font-bold mb-1 text-gray-900">{selectedUser.full_name || "Sin nombre"}</h2>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-xs text-gray-500 mb-1">Email</div>
                <div className="font-semibold text-sm">
                  {selectedUser.email}
                </div>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-xs text-gray-500 mb-1">Centro Universitario</div>
                <div className="font-semibold">{centers.find((center) => String(center.id) === String(selectedUser.campus))?.name || "No aplica"}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-primary-cyan">
                <div className="text-xs text-gray-700 mb-1">Rol</div>
                <span
                  className={`px-3 py-1 ${getRoleColor(selectedUser.role)} text-white rounded-full text-xs font-semibold`}
                >
                  {roleLabel(selectedUser.role)}
                </span>
              </div>
              <div className="bg-green-50 p-4 rounded-lg border-l-4 border-primary-mint">
                <div className="text-xs text-gray-600 mb-1">Estado</div>
                <span className={`px-3 py-1 ${selectedUser.is_active !== false ? "bg-green-500" : "bg-gray-500"} text-white rounded-full text-xs font-semibold`}>
                  {selectedUser.is_active !== false ? "Activo" : "Inactivo"}
                </span>
              </div>
            </div>

          </div>
        )}
      </Modal>

      <Modal
        isOpen={modalType === "createUser" || modalType === "editUser"}
        onClose={closeModal}
        title={modalType === "createUser" ? "Nuevo Usuario" : "Modificar Usuario"}
      >
        <form onSubmit={handleSubmit}>
          <FormField
            label="Nombre Completo"
            name="full_name"
            value={formData.full_name || ""}
            onChange={handleChange}
            placeholder="Ej. Dr Juan Pérez López"
          />
          <FormField
            label="Email"
            name="email"
            type="email"
            value={formData.email || ""}
            onChange={handleChange}
            placeholder="Ej. juan.perez@udg.mx"
            required={modalType === "createUser"}
            disabled={modalType === "editUser"}
          />
          {modalType === "createUser" && (
            <FormField label="Contraseña temporal" name="password" type="password" value={formData.password || ""} onChange={handleChange} placeholder="Mínimo 8 caracteres" />
          )}

          <FormField
            label="Rol"
            name="role"
            type="select"
            value={formData.role || ""}
            onChange={handleChange}
            options={[
              { value: "reviewer", label: "Revisor" },
              { value: "campus_admin", label: "Subadministrador" },
              { value: "admin", label: "Administrador" },
          ]}
        />

            {modalType === "editUser" && (
             <FormField
              label="Estado de la Cuenta"
              name="is_active"
              type="select"
              value={String(formData.is_active)}
              onChange={handleChange}
              options={[
                { value: "true", label: "Activo" },
                { value: "false", label: "Desactivado" },
              ]}
            />
          )}

          {formData.role !== "admin" && (
            <FormField
              label="Centro Universitario"
              name="campus"
              type="select"
              value={formData.campus || ""}
              onChange={handleChange}
              options={centers.map((center) => ({ value: center.id, label: center.acronym ? `${center.acronym} — ${center.name}` : center.name }))}
            />
          )}

          <div className="flex gap-3 mt-6">
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-primary-purple text-white rounded-lg font-semibold hover:bg-primary-pink"
            >
              {saving ? "Guardando..." : modalType === "createUser" ? "Crear" : "Guardar Cambios"}
            </button>
            <button
              type="button"
              onClick={closeModal}
              className="flex-1 px-4 py-2 bg-gray-300 text-gray-900 rounded-lg font-semibold hover:bg-gray-400"
            >
              Cancelar
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
