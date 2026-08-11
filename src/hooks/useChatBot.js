// src/hooks/useChatBot.js
import { useState, useEffect, useCallback } from "react";
import { ChatBotService } from "../services/chatbotService";

/**
 * Hook para manejar la conversación del chatbot basada en árbol de
 * decisión (botones). Cada nodo del backend trae un mensaje + las
 * opciones (botones) disponibles a continuación.
 */
export const useChatBot = (options = {}) => {
  const { autoStart = true, pagePath } = options;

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
      const node = await ChatBotService.startConversation(pagePath);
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
  }, [addMessage, pagePath]);

  useEffect(() => {
    if (autoStart) {
      startConversation();
    }
  }, [autoStart, startConversation]);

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
      const node = await ChatBotService.selectOption(option.next_node_id, pagePath);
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

  const sendFreeText = async (text) => {
    if (!text.trim()) return;

    addMessage({ text: text.trim(), sender: "user" });
    setIsTyping(true);

    try {
      const node = await ChatBotService.sendMessage(text.trim(), pagePath);
      addMessage({ text: node.message, sender: "bot" });
      setCurrentOptions(node.options || []);
    } catch (err) {
      setError(err.message);
      addMessage({
        text: "No pude procesar tu mensaje en este momento. Intenta usar una de las opciones.",
        sender: "bot",
        isError: true,
      });
    } finally {
      setIsTyping(false);
    }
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
