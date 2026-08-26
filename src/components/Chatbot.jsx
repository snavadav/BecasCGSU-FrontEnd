import { useState, useRef, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import chatIcon from "../assets/chat_pj.png";
import { useChatBot } from "../hooks/useChatBot";

export const ChatBot = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [isFooterVisible, setIsFooterVisible] = useState(false);
  const [isGreetingVisible, setIsGreetingVisible] = useState(true);
  const [inputMessage, setInputMessage] = useState("");
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const { messages, currentOptions, isTyping, selectOption, sendFreeText } =
    useChatBot({ autoStart: true, pagePath: location.pathname });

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

  useEffect(() => {
    const footer = document.getElementById("site-footer");
    if (!footer) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => setIsFooterVisible(entry.isIntersecting),
      { threshold: 0.05 },
    );

    observer.observe(footer);
    return () => observer.disconnect();
  }, [location.pathname]);

  useEffect(() => {
    setIsGreetingVisible(true);

    if (location.pathname !== "/becas") return undefined;

    const greetingTimer = window.setTimeout(() => {
      setIsGreetingVisible(false);
    }, 5000);

    return () => window.clearTimeout(greetingTimer);
  }, [location.pathname]);

  const shouldHideGreeting =
    isFooterVisible ||
    (location.pathname === "/becas" && !isGreetingVisible);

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
      {!isOpen && (
        <div
          className={`fixed bottom-20 right-20 z-[110] max-w-[calc(100vw-6rem)] rounded-[1.5rem] border border-blue-100 bg-white/95 px-4 py-3 text-sm leading-5 text-gray-700 shadow-[0_10px_25px_rgba(30,58,138,0.16)] backdrop-blur-sm transition-all duration-500 ease-out sm:bottom-24 sm:right-28 sm:max-w-xs ${
            shouldHideGreeting
              ? "pointer-events-none translate-y-2 opacity-0"
              : "translate-y-0 opacity-100"
          }`}
          aria-hidden="true"
        >
          <span className="font-semibold text-blue-900">¡Hola! Soy Pub.</span>{" "}
          Estoy aquí si necesitas ayuda.
          <span className="absolute -bottom-3 right-5 h-5 w-5 rounded-full border border-blue-100 bg-white"></span>
          <span className="absolute -bottom-6 right-1 h-3 w-3 rounded-full border border-blue-100 bg-white"></span>
        </div>
      )}

      {/* Botón flotante del chatbot */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-4 right-4 z-[120] flex h-16 w-16 items-center justify-center rounded-full bg-blue-900 text-white shadow-lg transition-all duration-300 hover:bg-blue-800 sm:bottom-6 sm:right-6 sm:h-20 sm:w-20 ${
          isOpen ? "rotate-180" : ""
        }`}
        aria-label={isOpen ? "Cerrar chat" : "Abrir chat"}
      >
        {isOpen ? (
          <FontAwesomeIcon
            icon="fa-solid fa-times"
            className="text-2xl sm:text-3xl"
          />
        ) : (
          <img
            src={chatIcon}
            alt="Chat icon"
            className="h-12 w-12 object-contain sm:h-16 sm:w-16"
          />
        )}
      </button>

      {/* Ventana del chat */}
      <div
        className={`fixed bottom-24 top-4 z-[110] max-h-[calc(100dvh-7rem)] transition-all duration-300 ease-in-out sm:bottom-28 sm:top-auto sm:h-[min(44rem,calc(100dvh-8rem))] ${
          isOpen
            ? "right-3 opacity-100 scale-100 sm:right-6"
            : "pointer-events-none right-3 scale-95 opacity-0 sm:right-6"
        } w-[calc(100vw-1.5rem)] max-w-[34rem] sm:w-[30rem] lg:w-[34rem]`}
      >
        <div className="bg-white rounded-2xl shadow-2xl ring-1 ring-black/5 flex h-full min-h-0 flex-col overflow-hidden">
          {/* Header */}
          <div className="flex shrink-0 items-center gap-3 bg-blue-900 px-4 py-3 text-white sm:px-5 sm:py-4">
            <div className="w-11 h-11 bg-white/10 rounded-full flex items-center justify-center">
              <img
                src={chatIcon}
                alt="Chat icon"
                className="w-15 h-15 md:w-15 md:h-15 object-contain"
              />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-lg text-primary-mint">
                Asistente Virtual
              </h3>
              <div className="flex items-center gap-2 text-xs md:text-sm opacity-90">
                <span className="w-2 h-2 bg-primary-mint rounded-full animate-pulse"></span>
                <span>En línea</span>
              </div>
            </div>
          </div>

          {/* Messages area */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-slate-50">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[88%] md:max-w-[82%] rounded-2xl px-4 py-3.5 ${
                    message.sender === "user"
                      ? "bg-primary-purple text-white rounded-br-none"
                      : message.isError
                        ? "bg-red-50 text-red-700 rounded-bl-none shadow-sm border border-red-200"
                        : "bg-white text-gray-800 rounded-bl-none shadow-sm"
                  }`}
                >
                  <p className="text-[15px] leading-6 md:text-base whitespace-pre-line break-words">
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
            <div className="max-h-[28%] shrink-0 overflow-y-auto border-t border-gray-200 bg-white px-4 py-2.5 sm:px-5">
              <p className="text-sm text-gray-700 mb-2 font-semibold">
                Elige una opción:
              </p>
              <div className="grid grid-cols-1 gap-2">
                {currentOptions.map((option) => (
                  <button
                    key={option.next_node_id}
                    onClick={() => handleOptionClick(option)}
                    className="rounded-xl border border-primary-purple bg-purple-50 px-3.5 py-2 text-left text-sm leading-5 text-primary-purple shadow-sm transition-all hover:-translate-y-0.5 hover:bg-purple-100 sm:px-4 sm:py-2.5"
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Entrada de texto libre para dudas frecuentes */}
          <div className="shrink-0 border-t border-gray-200 bg-white p-3 sm:p-4">
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                placeholder="Pregunta por fechas, requisitos o apoyos..."
                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:border-primary-purple focus:ring-2 focus:ring-primary-purple/20 text-[15px] md:text-base"
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputMessage.trim()}
                className="px-4 py-3 bg-primary-purple text-white rounded-xl hover:bg-primary-pink transition-all disabled:opacity-50 disabled:cursor-not-allowed"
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
