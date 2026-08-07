import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/useAuth";
import { StatCard } from "../components/StatCard";
import { ActivityCard } from "../components/ActivityCard";

const emptyScholarship = {
  title: "",
  description: "",
  application_start_date: "",
  application_end_date: "",
};

/** Panel limitado al centro asignado. El filtrado también se aplica en FastAPI. */
export function SubAdminPanel() {
  const { user } = useAuth();
  const isReviewer = user?.role === "reviewer";
  const [scholarships, setScholarships] = useState([]);
  const [form, setForm] = useState(emptyScholarship);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({ total: 0, active: 0, draft: 0, history: [] });

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [scholarshipsResponse, summaryResponse] = await Promise.all([
        api.get("/management/scholarships"),
        api.get("/management/summary"),
      ]);
      setScholarships(scholarshipsResponse.data);
      setSummary(summaryResponse.data);
    } catch (error) {
      alert(error.response?.data?.detail ?? "No se pudieron cargar los datos del centro");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const saveScholarship = async (event) => {
    event.preventDefault();
    try {
      const payload = {
        ...form,
        university_center_id: user.campus,
        application_start_date: new Date(form.application_start_date).toISOString(),
        application_end_date: new Date(form.application_end_date).toISOString(),
        status: "draft",
      };
      if (editingId) {
        await api.put(`/scholarships/${editingId}`, payload);
      } else {
        await api.post("/scholarships", payload);
      }
      setForm(emptyScholarship);
      setEditingId(null);
      setShowForm(false);
      await loadDashboard();
    } catch (error) {
      alert(error.response?.data?.detail ?? "No se pudo crear la beca");
    }
  };

  const editScholarship = (scholarship) => {
    setEditingId(scholarship.id);
    setForm({
      title: scholarship.title,
      description: scholarship.description,
      application_start_date: scholarship.application_start_date.slice(0, 10),
      application_end_date: scholarship.application_end_date.slice(0, 10),
    });
    setShowForm(true);
  };

  const deleteScholarship = async (scholarship) => {
    if (!window.confirm(`¿Eliminar la beca “${scholarship.title}”?`)) return;
    try {
      await api.delete(`/scholarships/${scholarship.id}`);
      await loadDashboard();
    } catch (error) {
      alert(error.response?.data?.detail ?? "No se pudo eliminar la beca");
    }
  };

  return (
    <section className="space-y-6">
      <header className="rounded-lg bg-primary-purple px-8 py-12 text-center text-white">
        <h1 className="text-3xl font-bold">
          {isReviewer ? "Panel de revisión" : "Panel de subadministración"}
        </h1>
        <p className="mt-2 opacity-90">
          {isReviewer
            ? "Consulta las becas de tu centro universitario."
            : "Gestiona únicamente las becas de tu centro universitario."}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <StatCard icon="fas fa-award" number={String(summary.total)} label="Becas registradas" />
        <StatCard icon="fas fa-check-circle" number={String(summary.active)} label="Becas activas" />
        <StatCard icon="fas fa-file-alt" number={String(summary.draft)} label="Becas en borrador" />
      </div>

      <section className="rounded-lg bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-xl font-bold text-primary-purple">Actividad reciente de tu centro</h2>
        <div className="space-y-3">
          {summary.history.length === 0 && <p className="text-gray-500">Aún no hay movimientos registrados.</p>}
          {summary.history.map((item) => {
            const action = {
              created: { title: "Beca creada", icon: "fa-plus-circle", color: "green-500" },
              updated: { title: "Beca modificada", icon: "fa-pen", color: "blue-500" },
              deleted: { title: "Beca eliminada", icon: "fa-trash", color: "red-500" },
            }[item.action];
            return <ActivityCard key={item.id} icon={action.icon} iconColor={action.color} borderColor={action.color} title={action.title} description={`${item.scholarship_title} · ${new Date(item.created_at).toLocaleString("es-MX")}`} />;
          })}
        </div>
      </section>

      {!isReviewer && (
        <button
          type="button"
          onClick={() => {
            setShowForm(!showForm);
            if (showForm) {
              setEditingId(null);
              setForm(emptyScholarship);
            }
          }}
          className="rounded-lg bg-primary-purple px-4 py-2 font-semibold text-white hover:bg-primary-pink"
        >
          {showForm ? "Cancelar" : "Nueva beca"}
        </button>
      )}

      {showForm && !isReviewer && (
        <form onSubmit={saveScholarship} className="grid gap-4 rounded-lg bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-primary-purple">{editingId ? "Editar beca" : "Nueva beca"}</h2>
          <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Nombre de la beca" className="rounded border p-3" />
          <textarea required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Descripción" className="min-h-28 rounded border p-3" />
          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-1 text-sm font-semibold">Inicio<input required type="date" value={form.application_start_date} onChange={(e) => setForm({ ...form, application_start_date: e.target.value })} className="rounded border p-3 font-normal" /></label>
            <label className="grid gap-1 text-sm font-semibold">Cierre<input required type="date" value={form.application_end_date} onChange={(e) => setForm({ ...form, application_end_date: e.target.value })} className="rounded border p-3 font-normal" /></label>
          </div>
          <button className="w-fit rounded bg-primary-mint px-4 py-2 font-semibold text-white">{editingId ? "Guardar cambios" : "Guardar borrador"}</button>
        </form>
      )}

      <div className="overflow-x-auto rounded-lg bg-white shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-gray-100"><tr><th className="p-4">Beca</th><th className="p-4">Estado</th><th className="p-4">Periodo</th>{!isReviewer && <th className="p-4">Acciones</th>}</tr></thead>
          <tbody>
            {!loading && scholarships.length === 0 && <tr><td colSpan={isReviewer ? 3 : 4} className="p-8 text-center text-gray-500">No hay becas registradas para tu centro.</td></tr>}
            {scholarships.map((scholarship) => (
              <tr key={scholarship.id} className="border-t">
                <td className="p-4"><div className="font-semibold">{scholarship.title}</div><div className="text-sm text-gray-500">{scholarship.university_centers?.acronym}</div></td>
                <td className="p-4">{scholarship.status}</td>
                <td className="p-4">{new Date(scholarship.application_start_date).toLocaleDateString("es-MX")} — {new Date(scholarship.application_end_date).toLocaleDateString("es-MX")}</td>
                {!isReviewer && <td className="p-4"><div className="flex gap-2"><button type="button" onClick={() => editScholarship(scholarship)} className="rounded bg-primary-purple px-3 py-1 text-sm font-semibold text-white">Editar</button><button type="button" onClick={() => deleteScholarship(scholarship)} className="rounded bg-red-600 px-3 py-1 text-sm font-semibold text-white">Eliminar</button></div></td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
