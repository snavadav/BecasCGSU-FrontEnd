import { useState, useEffect } from "react";
import { StatCard } from "../../components/StatCard";
import { Modal } from "../../components/Modal";
import { FormField } from "../../components/FormField";
import { ProgressBar } from "../../components/ProgressBar";
import { ActivityCard } from "../../components/ActivityCard";
import api from "../../api/axios";
import usersData from "../../mocks/usersAdmin.json";

// Etiquetas en español para los estados que maneja el backend
const STATUS_LABELS = {
  active: "Activa",
  draft: "Borrador",
  closed: "Cerrada",
  archived: "Archivada",
};

// Componente AdminPage
export default function AdminPage() {
  const [activeSection, setActiveSection] = useState("overview");
  const [scholarships, setScholarships] = useState([]);
  const [centers, setCenters] = useState([]);
  const [types, setTypes] = useState([]);
  const [users, setUsers] = useState(usersData);
  const [modalType, setModalType] = useState(null);
  const [selectedScholarship, setSelectedScholarship] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);

  // --- CARGA DE DATOS DESDE LA API ---

  const loadScholarships = async () => {
    try {
      const { data } = await api.get("/scholarships");
      setScholarships(data);
    } catch (error) {
      console.error(error);
      alert("No se pudieron cargar las becas");
    }
  };

  useEffect(() => {
    loadScholarships();
    api
      .get("/university-centers")
      .then((r) => setCenters(r.data))
      .catch(console.error);
    api
      .get("/scholarship-types")
      .then((r) => setTypes(r.data))
      .catch(console.error);
  }, []);

  // --- MODALES ---

  const openModal = (type, scholarship = null) => {
    setModalType(type);
    setSelectedScholarship(scholarship);
    if (scholarship) {
      // Preparamos los datos de la beca para el formulario de edición:
      // las fechas ISO se recortan a yyyy-mm-dd para el input date,
      // y los requisitos (lista) se convierten a texto con un renglón por requisito.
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
        frequency: scholarship.frequency ?? "",
        support_type: scholarship.support_type ?? "",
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
        university_center_id: "",
        requirements: "",
        monto: "",
        duracion: "",
        target_audience: "",
        frequency: "",
        support_type: "",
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
      user || {
        nombre: "",
        cargo: "",
        email: "",
        telefono: "",
        rol: "Revisor",
        estado: "Activo",
        departamento: "",
        fechaIngreso: "",
        permisos: "",
      },
    );
  };

  const closeModal = () => {
    setModalType(null);
    setSelectedScholarship(null);
    setSelectedUser(null);
  };

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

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
          frequency: formData.frequency || null,
          support_type: formData.support_type || null,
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

    // Usuarios: siguen con datos de prueba (pendiente conectar a la API)
    if (modalType === "createUser") {
      setUsers([...users, { ...formData, id: users.length + 1 }]);
    } else if (modalType === "editUser") {
      setUsers(
        users.map((u) =>
          u.id === selectedUser.id ? { ...formData, id: u.id } : u,
        ),
      );
    }
    closeModal();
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

  const getStatusColor = (estado) => {
    const colors = {
      Aprobada: "bg-green-500",
      "En Proceso": "bg-yellow-500",
      Rechazada: "bg-red-500",
      Activo: "bg-green-500",
      Inactivo: "bg-gray-500",
    };
    return colors[estado] || "bg-gray-500";
  };

  const getRoleColor = (rol) => {
    const colors = {
      Administrador: "bg-red-500",
      Subadministrador: "bg-blue-500",
      Revisor: "bg-purple-500",
    };
    return colors[rol] || "bg-gray-500";
  };

  return (
    <>
      <section className="bg-primary-purple text-white rounded-lg px-8 py-16 md:px-16 mb-8 text-center">
        <h1 className="text-4xl font-bold mb-2 text-white">
          <i className="fas fa-cog mr-3"></i>Panel de Administración
        </h1>
        <p className="text-lg opacity-90">
          Gestión integral del sistema de becas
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
          <i className="fas fa-chart-line mr-2"></i>Resumen
        </button>
        <button
          onClick={() => setActiveSection("scholarships")}
          className={`px-6 py-3 rounded-lg font-semibold whitespace-nowrap transition-all ${
            activeSection === "scholarships"
              ? "bg-primary-purple text-white"
              : "bg-white border border-gray-300 hover:bg-gray-50"
          }`}
        >
          <i className="fas fa-award mr-2"></i>Gestión de Becas
        </button>
        <button
          onClick={() => setActiveSection("users")}
          className={`px-6 py-3 rounded-lg font-semibold whitespace-nowrap transition-all ${
            activeSection === "users"
              ? "bg-primary-purple text-white"
              : "bg-white border border-gray-300 hover:bg-gray-50"
          }`}
        >
          <i className="fas fa-users mr-2"></i>Usuarios
        </button>
      </nav>

      {activeSection === "overview" && (
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              icon="fas fa-award"
              number={String(scholarships.length)}
              label="Total de Becas"
            />
            <StatCard
              icon="fas fa-file-alt"
              number="—"
              label="Solicitudes Recibidas"
            />
            <StatCard
              icon="fas fa-check-circle"
              number="—"
              label="Becas Otorgadas"
            />
            <StatCard
              icon="fas fa-dollar-sign"
              number="—"
              label="Presupuesto Ejercido"
            />
          </div>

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
        </div>
      )}

      {activeSection === "scholarships" && (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="bg-primary-purple text-white px-6 py-4 flex justify-between items-center">
            <h3 className="text-xl font-bold text-white">Gestión de Becas</h3>
            <button
              onClick={() => openModal("create")}
              className="px-4 py-2 bg-primary-mint rounded-lg font-semibold hover:bg-primary-cyan transition-all"
            >
              <i className="fas fa-plus mr-2"></i>Nueva Beca
            </button>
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
                  <th className="px-6 py-4 text-left font-semibold">Monto</th>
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
                      {s.scholarship_types?.name ?? "—"}
                    </td>
                    <td className="px-6 py-4">
                      {s.monto != null
                        ? `$${Number(s.monto).toLocaleString()}`
                        : "—"}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-primary-mint text-white rounded-full text-xs font-semibold">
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
                <div className="text-xs text-gray-700 mb-1">Monto</div>
                <div className="text-2xl font-bold text-primary-mint">
                  {selectedScholarship.monto != null
                    ? `$${Number(selectedScholarship.monto).toLocaleString()}`
                    : "—"}
                </div>
              </div>
              <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-primary-cyan">
                <div className="text-xs text-gray-700 mb-1">Estado</div>
                <span className="px-3 py-1 bg-primary-mint text-white rounded-full text-xs font-semibold">
                  {STATUS_LABELS[selectedScholarship.status] ??
                    selectedScholarship.status}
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
                <div className="text-xs text-gray-500 mb-1">
                  A quién va dirigido
                </div>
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
        isOpen={modalType === "create" || modalType === "edit"}
        onClose={closeModal}
        title={modalType === "create" ? "Nueva Beca" : "Editar Beca"}
        closeOnBackdrop={false}
      >
        <form onSubmit={handleSubmit}>
          <FormField
            label="Nombre de la Beca"
            name="title"
            value={formData.title || ""}
            onChange={handleChange}
          />

          <FormField
            label="Centro Universitario"
            name="university_center_id"
            type="select"
            value={formData.university_center_id || ""}
            onChange={handleChange}
            options={centers.map((c) => ({
              value: c.id,
              label: c.acronym ? `${c.acronym} — ${c.name}` : c.name,
            }))}
          />

          <FormField
            label="Monto"
            name="monto"
            type="number"
            value={formData.monto ?? ""}
            onChange={handleChange}
          />
          <FormField
            label="Descripción"
            name="description"
            type="textarea"
            value={formData.description || ""}
            onChange={handleChange}
          />
          <FormField
            label="Requisitos"
            name="requirements"
            type="textarea"
            value={formData.requirements || ""}
            onChange={handleChange}
          />
          <FormField
            label="Duración"
            name="duracion"
            value={formData.duracion || ""}
            onChange={handleChange}
          />

          <FormField
            label="A quién va dirigido"
            name="target_audience"
            type="textarea"
            value={formData.target_audience || ""}
            onChange={handleChange}
          />
          <FormField
            label="Periodicidad"
            name="frequency"
            value={formData.frequency || ""}
            onChange={handleChange}
          />
          <FormField
            label="Tipo de apoyo"
            name="support_type"
            value={formData.support_type || ""}
            onChange={handleChange}
          />
          <FormField
            label="Contacto"
            name="contact"
            value={formData.contact || ""}
            onChange={handleChange}
          />
          <FormField
            label="Link"
            name="url"
            type="url"
            value={formData.url || ""}
            onChange={handleChange}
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
              className="flex-1 px-4 py-2 bg-primary-purple text-white rounded-lg font-semibold hover:bg-primary-pink disabled:opacity-60"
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
              className="flex-1 px-4 py-2 bg-gray-300 text-gray-900 rounded-lg font-semibold hover:bg-gray-400"
            >
              Cancelar
            </button>
          </div>
        </form>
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
              <i className="fas fa-plus mr-2"></i>Nuevo Usuario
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
                      <div className="font-semibold">{user.nombre}</div>
                      <div className="text-sm text-gray-700">{user.cargo}</div>
                    </td>
                    <td className="px-6 py-4">{user.email}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 ${getRoleColor(user.rol)} text-white rounded-full text-xs font-semibold`}
                      >
                        {user.rol}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 ${getStatusColor(user.estado)} text-white rounded-full text-xs font-semibold`}
                      >
                        {user.estado}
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
                          Editar
                        </button>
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
            <div className="bg-primary-purple text-white p-4 rounded-lg">
              <h2 className="text-2xl font-bold mb-1">{selectedUser.nombre}</h2>
              <p className="text-purple-100">{selectedUser.cargo}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-xs text-gray-500 mb-1">Email</div>
                <div className="font-semibold text-sm">
                  {selectedUser.email}
                </div>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-xs text-gray-500 mb-1">Teléfono</div>
                <div className="font-semibold">{selectedUser.telefono}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-primary-cyan">
                <div className="text-xs text-gray-700 mb-1">Rol</div>
                <span
                  className={`px-3 py-1 ${getRoleColor(selectedUser.rol)} text-white rounded-full text-xs font-semibold`}
                >
                  {selectedUser.rol}
                </span>
              </div>
              <div className="bg-green-50 p-4 rounded-lg border-l-4 border-primary-mint">
                <div className="text-xs text-gray-600 mb-1">Estado</div>
                <span
                  className={`px-3 py-1 ${getStatusColor(selectedUser.estado)} text-white rounded-full text-xs font-semibold`}
                >
                  {selectedUser.estado}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-xs text-gray-500 mb-1">Departamento</div>
                <div className="font-semibold">{selectedUser.departamento}</div>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-xs text-gray-500 mb-1">
                  Fecha de Ingreso
                </div>
                <div className="font-semibold">
                  {new Date(selectedUser.fechaIngreso).toLocaleDateString(
                    "es-MX",
                  )}
                </div>
              </div>
            </div>

            <div className="bg-purple-50 p-4 rounded-lg border-l-4 border-primary-purple">
              <div className="text-sm font-semibold text-gray-700 mb-2">
                Permisos
              </div>
              <p className="text-gray-700">{selectedUser.permisos}</p>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={modalType === "createUser" || modalType === "editUser"}
        onClose={closeModal}
        title={modalType === "createUser" ? "Nuevo Usuario" : "Editar Usuario"}
      >
        <form onSubmit={handleSubmit}>
          <FormField
            label="Nombre Completo"
            name="nombre"
            value={formData.nombre || ""}
            onChange={handleChange}
          />
          <FormField
            label="Cargo"
            name="cargo"
            value={formData.cargo || ""}
            onChange={handleChange}
          />
          <FormField
            label="Email"
            name="email"
            type="email"
            value={formData.email || ""}
            onChange={handleChange}
          />
          <FormField
            label="Teléfono"
            name="telefono"
            value={formData.telefono || ""}
            onChange={handleChange}
          />
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2">Rol</label>
            <select
              name="rol"
              value={formData.rol || ""}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border rounded-lg"
            >
              <option value="Revisor">Revisor</option>
              <option value="Subadministrador">Subadministrador</option>
              <option value="Administrador">Administrador</option>
            </select>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2">Estado</label>
            <select
              name="estado"
              value={formData.estado || ""}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border rounded-lg"
            >
              <option value="Activo">Activo</option>
              <option value="Inactivo">Inactivo</option>
            </select>
          </div>
          <FormField
            label="Departamento"
            name="departamento"
            value={formData.departamento || ""}
            onChange={handleChange}
          />
          <FormField
            label="Fecha de Ingreso"
            name="fechaIngreso"
            type="date"
            value={formData.fechaIngreso || ""}
            onChange={handleChange}
          />
          <FormField
            label="Permisos"
            name="permisos"
            type="textarea"
            value={formData.permisos || ""}
            onChange={handleChange}
          />
          <div className="flex gap-3 mt-6">
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-primary-purple text-white rounded-lg font-semibold hover:bg-primary-pink"
            >
              {modalType === "createUser" ? "Crear" : "Guardar"}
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
