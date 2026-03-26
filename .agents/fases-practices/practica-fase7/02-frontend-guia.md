# Guía Frontend: Chat de IA y Dashboard Analítico (React + TypeScript)

## 1. Hook para el Chat de IA (`useAiChat.ts`)
```typescript
import { useState, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContexts";
import { peticionAuth } from "@/services/http/request";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export function useAiChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const { company } = useAuth();

  const sendMessage = useCallback(async (userMessage: string) => {
    if (!userMessage.trim()) return;

    // 1. Agregar el mensaje del usuario al historial
    const newUserMsg: Message = { role: "user", content: userMessage };
    setMessages(prev => [...prev, newUserMsg]);
    setLoading(true);

    try {
      // 2. Enviar al backend
      const response = await peticionAuth("ai/query", { message: userMessage }, {
        method: "POST",
      });

      // 3. Agregar la respuesta de la IA al historial
      const aiMsg: Message = { role: "assistant", content: response.data?.response };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      const errMsg: Message = {
        role: "assistant",
        content: "Lo siento, hubo un error al procesar tu consulta."
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  }, [company]);

  const clearChat = () => setMessages([]);

  return { messages, loading, sendMessage, clearChat };
}
```

## 2. Componente del Chat (`ChatAI.tsx`)
```tsx
import { useState } from "react";
import { useAiChat } from "@/features/dashboard/hooks/useAiChat";
import { Send, Bot, User, Trash2 } from "lucide-react";
import ReactMarkdown from "react-markdown";

export default function ChatAI() {
  const { messages, loading, sendMessage, clearChat } = useAiChat();
  const [input, setInput] = useState("");

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const msg = input;
    setInput("");
    await sendMessage(msg);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] bg-brand-card rounded-2xl border border-white/10">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Bot className="text-brand-light" size={22} />
          <span className="font-bold text-brand-text-muted">Asistente GOSYT</span>
        </div>
        <button onClick={clearChat} className="text-brand-text-muted hover:text-red-400 transition-colors">
          <Trash2 size={18} />
        </button>
      </div>

      {/* Mensajes */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <p className="text-brand-text-muted text-center text-sm mt-8">
            Pregúntame sobre el estado de tus órdenes, técnicos o estadísticas.
          </p>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            {msg.role === "assistant" && <Bot size={20} className="text-brand-light mt-1 shrink-0" />}
            <div className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm ${
              msg.role === "user"
                ? "bg-brand-light text-brand-card font-medium"
                : "bg-brand-accent text-brand-text-muted"
            }`}>
              <ReactMarkdown>{msg.content}</ReactMarkdown>
            </div>
            {msg.role === "user" && <User size={20} className="text-brand-text-muted mt-1 shrink-0" />}
          </div>
        ))}
        {loading && (
          <div className="flex gap-2 items-center text-brand-text-muted text-sm">
            <Bot size={18} className="text-brand-light" />
            <span className="animate-pulse">Pensando...</span>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-4 border-t border-white/10 flex gap-2">
        <input
          className="flex-1 bg-brand-accent text-brand-text-muted rounded-xl px-4 py-2 text-sm outline-none border border-transparent focus:border-brand-light"
          placeholder="¿Cuántas órdenes están pendientes?"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handleSend()}
        />
        <button
          onClick={handleSend}
          disabled={loading || !input.trim()}
          className="bg-brand-light text-brand-card px-4 py-2 rounded-xl font-bold hover:bg-brand-accent transition-all disabled:opacity-40"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}
```

## 3. Dashboard de KPIs (con Recharts)
```tsx
import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { peticionAuth } from "@/services/http/request";

export function OrdersChart({ companyId }: { companyId: number }) {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      const res = await peticionAuth(`ai/kpis?companyId=${companyId}`, null, { method: "GET" });
      setData(res?.data?.ordersByWeek ?? []);
    };
    load();
  }, [companyId]);

  return (
    <div className="bg-brand-card p-4 rounded-2xl border border-white/10">
      <h3 className="text-brand-text-muted font-bold mb-4">Órdenes Últimos 30 Días</h3>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#333" />
          <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#aaa" }} />
          <YAxis tick={{ fontSize: 10, fill: "#aaa" }} />
          <Tooltip contentStyle={{ background: "#1a1a2e", border: "none" }} />
          <Bar dataKey="count" fill="#4FC3F7" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
```

## Mejores Prácticas
1. **Streaming futuro**: Una vez confirmado que OpenAI funciona bien, puedes mejorar la UX usando `stream: true` en la API y `ReadableStream` en el cliente para que las letras aparezcan progresivamente (como ChatGPT).
2. **Acceso por Rol**: El Chat de IA debería ser accesible solo para `owner` y `jefe`. Protege la ruta con `verifyRole` en el backend Y en el Frontend con una verificación de contexto de auth.
