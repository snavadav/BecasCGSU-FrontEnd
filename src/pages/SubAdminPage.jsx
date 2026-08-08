import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/useAuth';
import { StatCard } from '../components/StatCard';
import { ActivityCard } from '../components/ActivityCard';

export function SubAdminPanel() {
  const { user } = useAuth();
  const [activeSection, setActiveSection] = useState('overview');
  
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({ total: 0, active: 0, draft: 0 });

  useEffect(() => {
    const loadCampusScholarships = async () => {
      setLoading(true);
      try {
        const response = await api.get('/scholarships');
        const allScholarships = response.data || [];

        const userCampus = user?.campus || user?.university_center_id;

        const campusScholarships = userCampus
          ? allScholarships.filter((s) => s.university_center_id === userCampus)
          : allScholarships;

        setScholarships(campusScholarships);

        setSummary({
          total: campusScholarships.length,
          active: campusScholarships.filter((s) => s.status === 'active').length,
          draft: campusScholarships.filter((s) => s.status === 'draft').length,
        });
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      loadCampusScholarships();
    }
  }, [user]);

  return (
    <>
      <section className="bg-primary-purple text-white rounded-lg p-12 mb-8 text-center">
        <h1 className="text-4xl font-bold mb-2">
          <i className="fas fa-cog mr-3"></i>Panel de Administración de Sede
        </h1>
        <p className="text-lg opacity-90">Gestión de becas para tu centro universitario</p>
      </section>

      <nav className="flex gap-4 mb-8 overflow-x-auto pb-2">
        <button
          onClick={() => setActiveSection('overview')}
          className={`px-6 py-3 rounded-lg font-semibold whitespace-nowrap transition-all ${
            activeSection === 'overview'
              ? 'bg-blue-900 text-white'
              : 'bg-white border border-gray-300 hover:bg-gray-50'
          }`}
        >
          <i className="fas fa-chart-line mr-2"></i>Resumen
        </button>
        <button
          onClick={() => setActiveSection('scholarships')}
          className={`px-6 py-3 rounded-lg font-semibold whitespace-nowrap transition-all ${
            activeSection === 'scholarships'
              ? 'bg-blue-900 text-white'
              : 'bg-white border border-gray-300 hover:bg-gray-50'
          }`}
        >
          <i className="fas fa-award mr-2"></i>Gestión de Becas
        </button>
        <button
          onClick={() => setActiveSection('applications')}
          className={`px-6 py-3 rounded-lg font-semibold whitespace-nowrap transition-all ${
            activeSection === 'applications'
              ? 'bg-blue-900 text-white'
              : 'bg-white border border-gray-300 hover:bg-gray-50'
          }`}
        >
          <i className="fas fa-file-alt mr-2"></i>Solicitudes
        </button>
      </nav>

      {activeSection === 'overview' && (
        <div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <StatCard icon="fas fa-award" number={String(summary.total)} label="Total Becas de tu Centro" />
            <StatCard icon="fas fa-check-circle" number={String(summary.active)} label="Becas Activas" />
            <StatCard icon="fas fa-file-alt" number={String(summary.draft)} label="Borradores" />
          </div>
        </div>
      )}

      {activeSection === 'scholarships' && (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="bg-blue-900 text-white px-6 py-4 flex justify-between items-center">
            <h3 className="text-xl font-bold">Becas de tu Centro Universitario</h3>
            <button className="px-4 py-2 bg-green-500 rounded-lg font-semibold hover:bg-green-600 transition-all">
              <i className="fas fa-plus mr-2"></i>Nueva Beca
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left font-semibold">Nombre de la Beca</th>
                  <th className="px-6 py-4 text-left font-semibold">Centro</th>
                  <th className="px-6 py-4 text-left font-semibold">Tipo</th>
                  <th className="px-6 py-4 text-left font-semibold">Estado</th>
                  <th className="px-6 py-4 text-left font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                      Cargando becas del centro...
                    </td>
                  </tr>
                ) : scholarships.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                      No hay becas registradas para tu centro universitario.
                    </td>
                  </tr>
                ) : (
                  scholarships.map((scholarship) => (
                    <tr key={scholarship.id} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="px-6 py-4 font-semibold">{scholarship.title}</td>
                      <td className="px-6 py-4">
                        {scholarship.university_centers?.acronym || scholarship.university_centers?.name || 'Tu Centro'}
                      </td>
                      <td className="px-6 py-4">{scholarship.scholarship_types?.name || 'General'}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 text-white rounded-full text-xs font-semibold ${
                            scholarship.status === 'active' ? 'bg-green-500' : 'bg-yellow-500'
                          }`}
                        >
                          {scholarship.status || 'activa'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button className="px-3 py-1 bg-blue-500 text-white rounded text-sm font-semibold hover:bg-blue-600">
                            Editar
                          </button>
                          <button className="px-3 py-1 bg-red-500 text-white rounded text-sm font-semibold hover:bg-red-600">
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeSection === 'applications' && (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="bg-blue-900 text-white px-6 py-4 flex justify-between items-center">
            <h3 className="text-xl font-bold">Solicitudes de Beca</h3>
            <select className="px-4 py-2 rounded-lg text-gray-900">
              <option>Todas las solicitudes</option>
              <option>En proceso</option>
              <option>Aprobadas</option>
              <option>Rechazadas</option>
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left font-semibold">Solicitante</th>
                  <th className="px-6 py-4 text-left font-semibold">Beca</th>
                  <th className="px-6 py-4 text-left font-semibold">Fecha</th>
                  <th className="px-6 py-4 text-left font-semibold">Estado</th>
                  <th className="px-6 py-4 text-left font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                    No hay solicitudes pendientes en este momento.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}