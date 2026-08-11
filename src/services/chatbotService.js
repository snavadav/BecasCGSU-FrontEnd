// src/services/chatbotService.js

// TODO: confirma si ya tienes una variable de entorno para la URL del backend
// (revisa src/config o tu .env.example). Si ya existe, usa esa en vez de esta.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function handleResponse(response) {
  if (!response.ok) {
    let detail = "Error al comunicarse con el chatbot";
    try {
      const errorData = await response.json();
      detail = errorData.detail || detail;
    } catch {
      // el body no era JSON, usamos el mensaje genérico
    }
    throw new Error(detail);
  }
  const data = await response.json();
  return data.node; // { id, message, options, is_final }
}

export const ChatBotService = {
  /**
   * Inicia la conversación y devuelve el nodo raíz
   * (mensaje de bienvenida + 4 opciones principales).
   */
  async startConversation(pagePath) {
    const params = new URLSearchParams();
    if (pagePath) params.set("page_path", pagePath);
    const response = await fetch(`${API_URL}/chatbot/start?${params.toString()}`);
    return handleResponse(response);
  },

  /**
   * Envía la opción elegida por el usuario (next_node_id del botón
   * presionado) y devuelve el siguiente nodo.
   */
  async selectOption(nodeId, pagePath) {
    const response = await fetch(`${API_URL}/chatbot/select`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ node_id: nodeId, page_path: pagePath }),
    });
    return handleResponse(response);
  },

  async sendMessage(message, pagePath) {
    const response = await fetch(`${API_URL}/chatbot/message`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, page_path: pagePath }),
    });
    return handleResponse(response);
  },
};
