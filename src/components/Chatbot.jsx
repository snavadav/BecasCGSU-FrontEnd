import { useState, useRef, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import chatIcon from "../assets/chat_pj.png";
import { useChatBot } from "../hooks/useChatBot";

export const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputMessage, setInputMessage] = useState("");
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const { messages, currentOptions, isTyping, selectOption, sendFreeText } =
    useChatBot({ autoStart: true });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, currentOptions]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;
    sendFreeText(inputMessage);
    setInputMessage("");
  };

  const handleOptionClick = (option) => {
    selectOption(option);
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString("es-MX", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <>
      {/* Botón flotante del chatbot */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 z-50 w-20 h-20 md:w-24 md:h-24 bg-blue-900 text-white rounded-full shadow-lg hover:bg-blue-800 transition-all duration-300 flex items-center justify-center ${
          isOpen ? "rotate-180" : ""
        }`}
        aria-label={isOpen ? "Cerrar chat" : "Abrir chat"}
      >
        {isOpen ? (
          <FontAwesomeIcon
            icon="fa-solid fa-times"
            className="text-3xl md:text-4xl"
          />
        ) : (
          <img
            src={chatIcon}
            alt="Chat icon"
            className="w-16 h-16 md:w-16 md:h-16 object-contain"
          />
        )}
      </button>

      {/* Ventana del chat */}
      <div
        className={`fixed z-40 transition-all duration-300 ease-in-out ${
          isOpen
            ? "bottom-24 md:bottom-28 right-4 md:right-6 opacity-100 scale-100"
            : "bottom-0 right-0 opacity-0 scale-95 pointer-events-none"
        } w-[calc(100vw-2rem)] md:w-96 max-w-md`}
      >
        <div className="bg-white rounded-lg shadow-2xl flex flex-col h-[calc(100vh-8rem)] md:h-[600px] max-h-[calc(100vh-8rem)]">
          {/* Header */}
          <div className="bg-blue-900 text-white p-4 rounded-t-lg flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-900 rounded-full flex items-center justify-center">
              <img
                src={chatIcon}
                alt="Chat icon"
                className="w-15 h-15 md:w-15 md:h-15 object-contain"
              />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-base md:text-lg text-primary-mint">
                Asistente Virtual
              </h3>
              <div className="flex items-center gap-2 text-xs md:text-sm opacity-90">
                <span className="w-2 h-2 bg-primary-mint rounded-full animate-pulse"></span>
                <span>En línea</span>
              </div>
            </div>
          </div>

          {/* Messages area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] md:max-w-[75%] rounded-lg p-3 ${
                    message.sender === "user"
                      ? "bg-primary-purple text-white rounded-br-none"
                      : message.isError
                        ? "bg-red-50 text-red-700 rounded-bl-none shadow-sm border border-red-200"
                        : "bg-white text-gray-800 rounded-bl-none shadow-sm"
                  }`}
                >
                  <p className="text-sm md:text-base whitespace-pre-line break-words">
                    {message.text}
                  </p>
                  <span
                    className={`text-xs mt-1 block ${
                      message.sender === "user"
                        ? "text-blue-200"
                        : "text-gray-500"
                    }`}
                  >
                    {formatTime(message.timestamp)}
                  </span>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white rounded-lg rounded-bl-none p-3 shadow-sm">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                    <span
                      className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0.1s" }}
                    ></span>
                    <span
                      className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0.2s" }}
                    ></span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Opciones del nodo actual (botones dinámicos del árbol de decisión) */}
          {!isTyping && currentOptions.length > 0 && (
            <div className="px-4 py-2 border-t border-gray-200 bg-white">
              <p className="text-xs text-gray-800 mb-2 font-semibold">
                Elige una opción:
              </p>
              <div className="grid grid-cols-1 gap-2 max-h-40 overflow-y-auto">
                {currentOptions.map((option) => (
                  <button
                    key={option.next_node_id}
                    onClick={() => handleOptionClick(option)}
                    className="text-xs md:text-sm p-2 bg-purple-50 hover:bg-purple-100 text-primary-purple rounded-lg transition-all text-left border border-primary-purple"
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input area (texto libre: por ahora limitado, listo para la IA a futuro) */}
          <div className="p-4 border-t border-gray-200 bg-white rounded-b-lg">
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                placeholder="Escribe tu mensaje..."
                className="flex-1 px-3 md:px-4 py-2 md:py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-primary-purple text-sm md:text-base"
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputMessage.trim()}
                className="px-3 md:px-4 py-2 md:py-3 bg-primary-purple text-white rounded-lg hover:bg-primary-pink transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FontAwesomeIcon icon="fa-solid fa-paper-plane" />
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2 text-center">
              Presiona Enter para enviar
            </p>
          </div>
        </div>
      </div>
    </>
  );
};
