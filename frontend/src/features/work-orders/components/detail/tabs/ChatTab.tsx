import { useState, useRef, useEffect, useMemo } from "react";
import { Send, Loader2, MessageSquare, Crown, CheckCheck, Clock, AlertCircle, ChevronDown, Volume2, VolumeX } from "lucide-react";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import { useAuth } from "@/contexts/AuthContexts";
import { useOrderChat } from "@/features/work-orders/hooks/useOrderChat";
import type { WorkOrder } from "@/features/work-orders/types/workOrder.types";
import { chatSound } from "@/features/work-orders/utils/chatSound";

interface ChatTabProps {
  order: WorkOrder;
}

function formatMessageDateDivider(dateStr: string): string {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) {
    return "Hoy";
  }
  if (date.toDateString() === yesterday.toDateString()) {
    return "Ayer";
  }
  return date.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
    year: date.getFullYear() !== today.getFullYear() ? "numeric" : undefined,
  });
}

export default function ChatTab({ order }: ChatTabProps) {
  const { user } = useAuth();
  const [inputText, setInputText] = useState("");
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [isMuted, setIsMuted] = useState(() => chatSound.getMuted());
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleToggleMute = () => {
    setIsMuted(chatSound.toggleMute());
  };

  // Hook orquestador de chat
  const {
    messages = [],
    isLoading = false,
    isSending = false,
    sendMessage = () => Promise.resolve(),
    typingUsers = [],
    sendTyping = () => {},
    markAsRead = () => Promise.resolve(),
  } = useOrderChat(order.id) || {};

  const isInitialLoadRef = useRef(true);

  // Auto-scroll al final cuando llegan mensajes nuevos
  const scrollToBottom = (smooth = true) => {
    if (typeof messagesEndRef.current?.scrollIntoView === "function") {
      messagesEndRef.current.scrollIntoView({
        behavior: smooth ? "smooth" : "auto",
      });
      setShowScrollBottom(false);
    }
  };

  // Marcar como leído al entrar o al recibir mensajes mientras el chat está abierto
  useEffect(() => {
    markAsRead();
  }, [order.id, messages.length, markAsRead]);

  // Manejador del scroll para el botón flotante "Mensajes nuevos ↓"
  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const isNearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 70;
    setShowScrollBottom(!isNearBottom);
  };

  useEffect(() => {
    // Si el usuario está cerca del final, bajamos automáticamente
    const el = scrollContainerRef.current;
    const isNearBottom = el ? el.scrollHeight - el.scrollTop - el.clientHeight < 120 : true;

    if (isNearBottom || isInitialLoadRef.current) {
      scrollToBottom(!isInitialLoadRef.current);
    } else {
      setShowScrollBottom(true);
    }

    // Si es la carga inicial del historial, no reproducimos sonido
    if (isInitialLoadRef.current) {
      if (messages.length > 0 || !isLoading) {
        isInitialLoadRef.current = false;
      }
      return;
    }

    // Solo suena para mensajes que entran en vivo por WebSocket mientras el chat está abierto
    const lastMsg = messages[messages.length - 1];
    if (lastMsg && Number(lastMsg.userId) !== Number(user?.id)) {
      chatSound.playMessagePop();
    }
  }, [messages.length, user?.id, isLoading]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setInputText(val);

    if (!val.trim()) {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      sendTyping(false);
      return;
    }

    sendTyping(true);

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      sendTyping(false);
    }, 2500);
  };

  const handleBlur = () => {
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    sendTyping(false);
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || isSending) return;

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    sendTyping(false);

    const textToSend = inputText;
    setInputText(""); // Limpiamos el input de inmediato para agilidad
    await sendMessage(textToSend);
    scrollToBottom(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Agrupación de mensajes con separadores de fecha
  const messagesWithDividers = useMemo(() => {
    const items: Array<
      | { type: "divider"; label: string; key: string }
      | { type: "message"; data: typeof messages[0]; key: string }
    > = [];

    let lastDate = "";
    for (const msg of messages) {
      const dateDivider = formatMessageDateDivider(msg.createdAt);
      if (dateDivider !== lastDate) {
        items.push({
          type: "divider",
          label: dateDivider,
          key: `div-${dateDivider}-${msg._id}`,
        });
        lastDate = dateDivider;
      }
      items.push({
        type: "message",
        data: msg,
        key: msg._id,
      });
    }

    return items;
  }, [messages]);

  return (
    <div className="relative flex flex-col h-[480px] bg-slate-50/60 rounded-xl border border-slate-200/80 overflow-hidden">
      {/* 1. Cabecera contextual del chat */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-white border-b border-slate-200/80 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-brand/10 text-brand flex items-center justify-center">
            <MessageSquare size={15} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800">
              Canal de Obra · {order.numeroOrden}
            </p>
            <p className="text-[10px] text-slate-400">
              Comunicación en tiempo real para el equipo asignado
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleToggleMute}
          title={isMuted ? "Activar sonidos del chat" : "Silenciar sonidos del chat"}
          aria-label={isMuted ? "Activar sonidos" : "Silenciar sonidos"}
          className={`p-1.5 rounded-lg border transition-colors cursor-pointer flex items-center gap-1.5 text-xs ${
            isMuted
              ? "bg-slate-100 text-slate-400 border-slate-200 hover:text-slate-600"
              : "bg-brand/10 text-brand border-brand/20 hover:bg-brand/20"
          }`}
        >
          {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          <span className="text-[10px] font-medium hidden sm:inline">
            {isMuted ? "Silenciado" : "Sonido"}
          </span>
        </button>
      </div>

      {/* 2. Área de Mensajes con Scroll */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-4 space-y-3.5 relative"
      >
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full gap-2 text-slate-400">
            <Loader2 size={24} className="animate-spin text-brand" />
            <p className="text-xs">Cargando mensajes del canal...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6 text-slate-400">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-2 text-slate-400">
              <MessageSquare size={20} />
            </div>
            <p className="text-xs font-semibold text-slate-700">Sin mensajes todavía</p>
            <p className="text-[11px] text-slate-400 max-w-xs mt-0.5">
              Sé el primero en reportar un avance, duda o novedad sobre esta orden.
            </p>
          </div>
        ) : (
          messagesWithDividers.map((item) => {
            if (item.type === "divider") {
              return (
                <div key={item.key} className="flex justify-center my-2">
                  <span className="text-[10px] font-semibold bg-slate-200/80 text-slate-600 px-3 py-0.5 rounded-full shadow-2xs">
                    {item.label}
                  </span>
                </div>
              );
            }

            const msg = item.data;
            const isMe = Number(msg.userId) === Number(user?.id);
            const isLider = Number(msg.userId) === Number(order.liderId);
            const timeString = new Date(msg.createdAt).toLocaleTimeString("es-ES", {
              hour: "2-digit",
              minute: "2-digit",
            });

            // Visto: leído por algún miembro que no sea el autor del mensaje
            const isRead =
              Array.isArray(msg.readBy) &&
              msg.readBy.some((id) => Number(id) !== Number(msg.userId));

            return (
              <div
                key={item.key}
                className={`flex gap-2.5 max-w-[85%] sm:max-w-[75%] ${
                  isMe ? "ml-auto flex-row-reverse" : "mr-auto"
                }`}
              >
                {/* Avatar para mensajes de otros */}
                {!isMe && (
                  <div className="relative shrink-0 mt-0.5">
                    <ImageWithFallback
                      src={msg.userAvatar ?? undefined}
                      alt={msg.userName}
                      fallbackSrc="/avatarsinperfil.jpg"
                      className={`w-7 h-7 rounded-full object-cover border ${
                        isLider ? "border-amber-400 ring-1 ring-amber-400" : "border-slate-200"
                      }`}
                    />
                    {isLider && (
                      <span className="absolute -top-1 -right-1 bg-amber-500 text-white rounded-full p-0.5 shadow-xs">
                        <Crown size={8} className="fill-white" />
                      </span>
                    )}
                  </div>
                )}

                {/* Burbuja del mensaje */}
                <div className="flex flex-col">
                  {!isMe && (
                    <div className="flex items-center gap-1.5 mb-1 pl-1">
                      <span className="text-[11px] font-bold text-slate-700">
                        {msg.userName}
                      </span>
                      {isLider && (
                        <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.2 rounded-xs border border-amber-300">
                          Líder
                        </span>
                      )}
                      <span className="text-[10px] text-slate-400 capitalize">
                        · {msg.userRole}
                      </span>
                    </div>
                  )}

                  <div
                    className={`rounded-2xl px-3.5 py-2 text-xs leading-relaxed shadow-xs ${
                      isMe
                        ? "bg-slate-900 text-white rounded-tr-xs"
                        : "bg-white text-slate-800 border border-slate-200/80 rounded-tl-xs"
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                    <div className="flex items-center justify-end gap-1 text-[9px] text-right mt-1 font-mono text-slate-400">
                      <span>{timeString}</span>
                      {isMe && (
                        <span className="inline-flex items-center">
                          {msg.status === "sending" ? (
                            <Clock size={11} className="text-slate-400 animate-pulse" />
                          ) : msg.status === "error" ? (
                            <button
                              type="button"
                              onClick={() => sendMessage(msg.text)}
                              title="No enviado. Toca para reintentar"
                              className="text-rose-400 hover:text-rose-300 cursor-pointer inline-flex items-center gap-0.5"
                            >
                              <AlertCircle size={11} />
                              <span className="text-[8px]">Reintentar</span>
                            </button>
                          ) : isRead ? (
                            <CheckCheck size={13} className="text-brand shrink-0" />
                          ) : (
                            <CheckCheck size={13} className="text-slate-400 shrink-0" />
                          )}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Botón flotante "Mensajes nuevos ↓" */}
      {showScrollBottom && (
        <button
          type="button"
          onClick={() => scrollToBottom(true)}
          className="absolute bottom-16 right-4 z-20 flex items-center gap-1 px-3 py-1.5 rounded-full bg-brand text-white text-[11px] font-semibold shadow-lg hover:bg-brand-dark transition-all cursor-pointer animate-bounce"
        >
          <ChevronDown size={14} />
          <span>Mensajes nuevos</span>
        </button>
      )}

      {/* Indicador de "Escribiendo..." */}
      {Array.isArray(typingUsers) && typingUsers.length > 0 && (
        <div className="flex items-center gap-1.5 px-4 py-1.5 text-[11px] text-slate-500 bg-slate-100/90 border-t border-slate-200/80 shrink-0 animate-fadeIn">
          <span className="font-semibold text-slate-700">{typingUsers.join(", ")}</span>
          <span>{typingUsers.length > 1 ? "están escribiendo" : "está escribiendo"}</span>
          <span className="flex gap-0.5 items-center ml-1">
            <span className="w-1.5 h-1.5 rounded-full bg-brand animate-bounce" style={{ animationDelay: "0ms" }} />
            <span className="w-1.5 h-1.5 rounded-full bg-brand animate-bounce" style={{ animationDelay: "150ms" }} />
            <span className="w-1.5 h-1.5 rounded-full bg-brand animate-bounce" style={{ animationDelay: "300ms" }} />
          </span>
        </div>
      )}

      {/* 3. Input de Envío */}
      <form
        onSubmit={handleSend}
        className="flex items-center gap-2 p-2.5 bg-white border-t border-slate-200/80 shrink-0"
      >
        <textarea
          rows={1}
          value={inputText}
          onChange={handleTextChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          placeholder="Escribe un mensaje... (Enter para enviar)"
          className="flex-1 resize-none bg-slate-100/70 focus:bg-white text-xs text-slate-800 placeholder-slate-400 rounded-xl px-3.5 py-2.5 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent transition-all max-h-24"
        />
        <button
          type="submit"
          disabled={!inputText.trim() || isSending}
          aria-label="Enviar mensaje"
          className="w-9 h-9 rounded-xl bg-brand text-white flex items-center justify-center shrink-0 hover:bg-brand-dark disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer shadow-xs active:scale-95"
        >
          {isSending ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Send size={15} />
          )}
        </button>
      </form>
    </div>
  );
}
