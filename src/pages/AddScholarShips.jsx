import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import api from '../api/axios';

export const AddScholarShips = () => {
  const [formData, setFormData] = useState({
    nombre: '',
    categoria: '',
    centros: '',
    descripcion: '',
    dirigido: '',
    requisitos: '',
    periodicidad: '',
    apoyo: '',
    contacto: '',
    link: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      nombre: formData.nombre,
      categoria: formData.categoria,
      centros_universitarios: formData.centros,
      descripcion: formData.descripcion,
      publico_objetivo: formData.dirigido,
      requisitos: formData.requisitos,
      periodicidad: formData.periodicidad,
      tipo_apoyo: formData.apoyo,
      contacto: formData.contacto,
      enlace: formData.link
    };

    try {
      await api.post('/scholarships', payload);
      alert('Beca guardada exitosamente');
    } catch (error) {
      console.error('Error al guardar la beca en el backend:', error);
      alert(error?.response?.data?.error || error?.response?.data?.message || 'Error al guardar la beca');
    } finally {
      setFormData({
        nombre: '',
        categoria: '',
        centros: '',
        descripcion: '',
        dirigido: '',
        requisitos: '',
        periodicidad: '',
        apoyo: '',
        contacto: '',
        link: ''
      });
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen pb-12">
      <div className="bg-[#48627d] py-14 text-center px-4">
        <h1 className="text-4xl font-bold text-white mb-3">
          Agregar Nueva Beca
        </h1>
        <p className="text-gray-300 text-lg">
          Registra una nueva oportunidad de financiamiento en la plataforma.
        </p>
      </div>

      <div className="max-w-4xl mx-auto p-6 md:p-10 -mt-8 bg-white rounded-2xl shadow-lg border border-gray-100 relative z-10">
        
        <div className="flex items-center gap-3 mb-8 py-2.5 px-4 bg-[#ebb7f7] border border-[#832ea8] rounded-lg">
          <div className="bg-[#832ea8] text-white rounded-full flex items-center justify-center w-7 h-7 shrink-0">
            <FontAwesomeIcon icon="fa-solid fa-info" className="text-sm" />
          </div>
          <h2 className="text-lg font-bold text-[#832ea8]">
            Información de la Beca
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            
            <div className="col-span-1 md:col-span-2">
              <label className="flex items-center gap-2 text-base font-bold text-[#832ea8] mb-2">
                <FontAwesomeIcon icon="fa-solid fa-award" className="text-lg" />
                Nombre de la Beca
              </label>
              <input
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#832ea8] focus:border-[#832ea8] outline-none transition-all text-gray-700"
                placeholder="Ej. Becas de inglés y cómputo o Seguro PREVEM"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-base font-bold text-[#832ea8] mb-2">
                <FontAwesomeIcon icon="fa-solid fa-layer-group" className="text-lg" />
                Categoría
              </label>
              <input
                type="text"
                name="categoria"
                value={formData.categoria}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#832ea8] focus:border-[#832ea8] outline-none transition-all text-gray-700"
                placeholder="Ej. Institucional"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-base font-bold text-[#832ea8] mb-2">
                <FontAwesomeIcon icon="fa-solid fa-university" className="text-lg" />
                Centros Universitarios
              </label>
              <input
                type="text"
                name="centros"
                value={formData.centros}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#832ea8] focus:border-[#832ea8] outline-none transition-all text-gray-700"
                placeholder="Ej. CUAAD"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-base font-bold text-[#832ea8] mb-2">
                <FontAwesomeIcon icon="fa-solid fa-users" className="text-lg" />
                A quién va dirigido
              </label>
              <input
                type="text"
                name="dirigido"
                value={formData.dirigido}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#832ea8] focus:border-[#832ea8] outline-none transition-all text-gray-700"
                placeholder="Ej. Estudiantes activos del CUAAD"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-base font-bold text-[#832ea8] mb-2">
                <FontAwesomeIcon icon="fa-solid fa-calendar-alt" className="text-lg" />
                Periodicidad
              </label>
              <input
                type="text"
                name="periodicidad"
                value={formData.periodicidad}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#832ea8] focus:border-[#832ea8] outline-none transition-all text-gray-700"
                placeholder="Ej. Semestral, anual o cuando ocurra el siniestro"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-base font-bold text-[#832ea8] mb-2">
                <FontAwesomeIcon icon="fa-solid fa-hand-holding-dollar" className="text-lg" />
                Tipo de Apoyo
              </label>
              <input
                type="text"
                name="apoyo"
                value={formData.apoyo}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#832ea8] focus:border-[#832ea8] outline-none transition-all text-gray-700"
                placeholder="Ej. Económico o Becas de servicios de apoyo"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-base font-bold text-[#832ea8] mb-2">
                <FontAwesomeIcon icon="fa-solid fa-envelope" className="text-lg" />
                Contacto
              </label>
              <input
                type="text"
                name="contacto"
                value={formData.contacto}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#832ea8] focus:border-[#832ea8] outline-none transition-all text-gray-700"
                placeholder="Ej. Unidad de Becas. Tel: (33) 1202-3000 ext. 38712"
              />
            </div>

            <div className="col-span-1 md:col-span-2">
              <label className="flex items-center gap-2 text-base font-bold text-[#832ea8] mb-2">
                <FontAwesomeIcon icon="fa-solid fa-link" className="text-lg" />
                Link Oficial
              </label>
              <input
                type="url"
                name="link"
                value={formData.link}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#832ea8] focus:border-[#832ea8] outline-none transition-all text-gray-700"
                placeholder="https://..."
              />
            </div>

            <div className="col-span-1 md:col-span-2">
              <label className="flex items-center gap-2 text-base font-bold text-[#832ea8] mb-2">
                <FontAwesomeIcon icon="fa-solid fa-align-left" className="text-lg" />
                Descripción del Programa
              </label>
              <textarea
                name="descripcion"
                value={formData.descripcion}
                onChange={handleChange}
                required
                rows="3"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#832ea8] focus:border-[#832ea8] outline-none resize-none transition-all text-gray-700"
                placeholder="Ej. El programa ofrece a los estudiantes acceso a talleres, atención médica o apoyo económico para facilitar el aprendizaje."
              ></textarea>
            </div>

            <div className="col-span-1 md:col-span-2">
              <label className="flex items-center gap-2 text-base font-bold text-[#832ea8] mb-2">
                <FontAwesomeIcon icon="fa-solid fa-list-check" className="text-lg" />
                Requisitos
              </label>
              <textarea
                name="requisitos"
                value={formData.requisitos}
                onChange={handleChange}
                required
                rows="3"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#832ea8] focus:border-[#832ea8] outline-none resize-none transition-all text-gray-700"
                placeholder="Ej. Ser estudiante activo del CUAAD, participar según convocatoria o presentar la póliza vigente."
              ></textarea>
            </div>
          </div>

          <div className="flex justify-end gap-4 mt-8 pt-6 border-t border-gray-100">
            <button
              type="button"
              onClick={() => window.history.back()}
              className="px-6 py-3 bg-[#d1d5db] rounded-lg font-bold text-gray-700 hover:bg-gray-400 transition-colors flex items-center gap-2"
            >
              <FontAwesomeIcon icon="fa-solid fa-times" className="text-lg" />
              Cancelar
            </button>
            <button
              type="submit"
              className="px-6 py-3 bg-[#832ea8] text-white rounded-lg font-bold hover:bg-[#682485] transition-colors flex items-center gap-2"
            >
              <FontAwesomeIcon icon="fa-solid fa-paper-plane" className="text-lg" />
              Guardar Beca
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};