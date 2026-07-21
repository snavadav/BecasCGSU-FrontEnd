const STORAGE_KEY = 'savedScholarships';

const normalizeScholarship = (payload) => ({
  id: payload.id || `local-${Date.now()}`,
  title: payload.nombre || payload.title || 'Beca sin título',
  description: payload.descripcion || payload.description || 'Sin descripción disponible.',
  institution: payload.centros_universitarios || payload.institution || 'Universidad de Guadalajara',
  amount: payload.tipo_apoyo || payload.amount || 'Por definir',
  deadline: payload.periodicidad || payload.deadline || 'Por definir',
  beneficiaries: payload.publico_objetivo || payload.beneficiaries || 'Estudiantes',
  requirements: payload.requisitos ? payload.requisitos.split('\n').filter(Boolean) : [],
  status: payload.status || 'open',
  category: payload.categoria || payload.category || 'General',
  contacto: payload.contacto || '',
  link: payload.enlace || payload.link || '',
  createdAt: new Date().toISOString(),
});

export const loadSavedScholarships = () => {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('No se pudieron leer las becas guardadas localmente:', error);
    return [];
  }
};

export const saveScholarshipToStorage = (payload) => {
  if (typeof window === 'undefined') {
    return [];
  }

  const normalized = normalizeScholarship(payload);
  const current = loadSavedScholarships();
  const next = [normalized, ...current.filter((item) => item.id !== normalized.id)];

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch (error) {
    console.error('No se pudo guardar la beca localmente:', error);
  }

  return next;
};
