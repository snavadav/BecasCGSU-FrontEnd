import { useState } from "react";
import { Outlet } from "react-router-dom";

import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { ChatBot } from "../components/Chatbot";
import { ApplicationModal } from "../components/ApplicationModal";
import { useAuth } from "../context/useAuth";
import { AnalyticsService } from "../services/analyticsServices";

/**
 * Layout principal para las páginas públicas.
 */
export function UserLayout() {
  const { user } = useAuth();

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedScholarship, setSelectedScholarship] =
    useState(null);

  /**
   * Registra la consulta y abre la ficha informativa.
   *
   * El modal se abre incluso si falla el registro estadístico,
   * para no bloquear al usuario.
   */
  const handleApply = async (scholarship) => {
    setSelectedScholarship(scholarship);
    setModalOpen(true);

    if (!scholarship?.id || !scholarship?.title) {
      return;
    }

    try {
      await AnalyticsService.registerScholarshipClick(
        scholarship.id,
        scholarship.title,
      );
    } catch (error) {
      console.error(
        "No se pudo registrar la consulta de la beca:",
        error,
      );
    }
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedScholarship(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header role={user?.role} />

      <main className="mx-auto max-w-7xl px-4 pb-12 pt-32 sm:px-6">
        <Outlet context={{ handleApply }} />
      </main>

      <ApplicationModal
        isOpen={modalOpen}
        onClose={closeModal}
        scholarship={selectedScholarship}
      />

      <ChatBot />
      <Footer className="mt-12" />
    </div>
  );
}