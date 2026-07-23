// src/hooks/useChatBot.js
import { useState, useEffect, useCallback } from "react";
import { ChatBotService } from "../services/chatbotService";

/**
 * Hook para manejar la conversación del chatbot basada en árbol de
 * decisión (botones). Cada nodo del backend trae un mensaje + las
 * opciones (botones) disponibles a continuación.
 */
export const useChatBot = (options = {}) => {
  const { autoStart = true } = options;

  const [messages, setMessages] = useState([]);
  // Opciones (botones) del nodo actual, mostradas debajo de los mensajes
  const [currentOptions, setCurrentOptions] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState(null);

  const addMessage = useCallback((message) => {
    const newMessage = {
      id: `${Date.now()}-${Math.random()}`,
      timestamp: new Date(),
      ...message,
    };
    setMessages((prev) => [...prev, newMessage]);
    return newMessage;
  }, []);

  const startConversation = useCallback(async () => {
    setError(null);
    setIsTyping(true);
    try {
      const node = await ChatBotService.startConversation();
      addMessage({ text: node.message, sender: "bot" });
      setCurrentOptions(node.options || []);
      setIsConnected(true);
    } catch (err) {
      setError(err.message);
      addMessage({
        text: "No pude conectarme con el asistente en este momento. Intenta más tarde.",
        sender: "bot",
        isError: true,
      });
      setIsConnected(false);
    } finally {
      setIsTyping(false);
    }
  }, [addMessage]);

  useEffect(() => {
    if (autoStart) {
      startConversation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * El usuario presionó un botón (opción). Mandamos su `next_node_id`
   * al backend y mostramos el siguiente nodo.
   */
  const selectOption = async (option) => {
    setError(null);

    // Mostramos lo que el usuario "eligió" como si lo hubiera escrito
    addMessage({ text: option.label, sender: "user" });
    setCurrentOptions([]); // ocultamos botones mientras responde el bot
    setIsTyping(true);

    try {
      const node = await ChatBotService.selectOption(option.next_node_id);
      addMessage({ text: node.message, sender: "bot" });
      setCurrentOptions(node.options || []);
    } catch (err) {
      setError(err.message);
      addMessage({
        text: "Lo siento, tuve un problema para procesar esa opción. Intenta de nuevo.",
        sender: "bot",
        isError: true,
      });
    } finally {
      setIsTyping(false);
    }
  };

  /**
   * Punto de extensión para texto libre. Por ahora no hay IA conectada,
   * así que solo mostramos un mensaje explicativo. Cuando conecten la
   * IA, aquí es donde se llamará al endpoint correspondiente.
   */
  const sendFreeText = async (text) => {
    if (!text.trim()) return;

    addMessage({ text: text.trim(), sender: "user" });
    setIsTyping(true);

    // Simulamos un pequeño delay para que se sienta natural
    await new Promise((resolve) => setTimeout(resolve, 400));

    addMessage({
      text: "Por ahora solo puedo ayudarte con las opciones de los botones 🙂. ¡Muy pronto podré entender mensajes escritos libremente!",
      sender: "bot",
    });
    setIsTyping(false);
  };

  const resetConversation = async () => {
    setMessages([]);
    setCurrentOptions([]);
    setError(null);
    await startConversation();
  };

  return {
    // Estado
    messages,
    currentOptions,
    isTyping,
    isConnected,
    error,

    // Métodos
    selectOption,
    sendFreeText,
    resetConversation,
  };
};
