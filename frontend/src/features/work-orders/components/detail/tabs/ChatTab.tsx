import { useState, useRef, useEffect } from "react";
import { Send, Loader2, MessageSquare, Crown } from "lucide-react";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import { useAuth } from "@/contexts/AuthContexts";
import { useOrderChat } from "@/features/work-orders/hooks/useOrderChat";
import type { WorkOrder } from "@/features/work-orders/types/workOrder.types";
import { chatSound } from "@/features/work-orders/utils/chatSound";


interface ChatTabProps {
  order: WorkOrder;
}

export default function ChatTab({ order }: ChatTabProps) {

  const { user } = useAuth();
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Hook orquestador de chat
  const { messages, isLoading, isSending, sendMessage } = useOrderChat(order.id);

  const isInitialLoadRef = useRef(true);

  // Auto-scroll al final cuando llegan mensajes nuevos
  const scrollToBottom = (smooth = true) => {
    if (typeof messagesEndRef.current?.scrollIntoView === "function") {
      messagesEndRef.current.scrollIntoView({
        behavior: smooth ? "smooth" : "auto",
      });
    }
  };

  useEffect(() => {
    scrollToBottom(false);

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

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || isSending) return;
    const textToSend = inputText;
    setInputText(""); // Limpiamos el input de inmediato para máxima agilidad
    await sendMessage(textToSend);
    scrollToBottom(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    
    <div className="flex flex-col h-[480px] bg-slate-50/60 rounded-xl border border-slate-200/80 overflow-hidden">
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
      </div>
      {/* 2. Área de Mensajes con Scroll */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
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
          messages.map((msg) => {
            const isMe = Number(msg.userId) === Number(user?.id);
            const isLider = Number(msg.userId) === Number(order.liderId);
            const timeString = new Date(msg.createdAt).toLocaleTimeString("es-ES", {
              hour: "2-digit",
              minute: "2-digit",
            });
            return (
              <div
                key={msg._id}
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
                  {/* Encabezado del remitente (si no soy yo) */}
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
                    <div
                      className={`text-[9px] text-right mt-1 font-mono ${
                        isMe ? "text-slate-400" : "text-slate-400"
                      }`}
                    >
                      {timeString}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>
      {/* 3. Input de Envío */}
      <form
        onSubmit={handleSend}
        className="flex items-center gap-2 p-2.5 bg-white border-t border-slate-200/80 shrink-0"
      >
        <textarea
          rows={1}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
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
