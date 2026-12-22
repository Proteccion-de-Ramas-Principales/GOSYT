import { useState } from "react";
import {
  MessageSquare,
  Mail,
  Clock,
  ShieldCheck,
  ChevronDown,
  HelpCircle,
  ExternalLink,
  Copy,
  Check,
  Lightbulb,
  Send,
} from "lucide-react";
import { useCreateFeedbackMutation } from "@/features/feedback/hooks/useCreateFeedbackMutation";
import type { FeedbackCategory } from "@/features/feedback/types/feedback.types";

export default function SupportPage() {
  const [copied, setCopied] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [category, setCategory] = useState<FeedbackCategory>("nueva_funcion");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const createFeedbackMutation = useCreateFeedbackMutation();

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;

    await createFeedbackMutation.mutateAsync({
      category,
      subject: subject.trim(),
      message: message.trim(),
    });
    setSubject("");
    setMessage("");
    setCategory("nueva_funcion");
  };

  const whatsappNumber = "+57 310 772 9036";
  const whatsappUrl =
    "https://wa.me/573107729036?text=Hola%20equipo%20de%20soporte%20GOSYT,%20necesito%20asistencia%20t%C3%A9cnica%20con%20mi%20cuenta.";

  const supportEmail = "soporte@gosyt.com";

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(supportEmail);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const faqs = [
    {
      q: "¿Cómo asigno una orden de trabajo a un técnico?",
      a: "Desde el módulo de 'Órdenes de trabajo', abre el menú de acciones de la orden deseada y selecciona 'Asignar técnico'. Podrás designar a uno o varios técnicos y definir un líder operativo.",
    },
    {
      q: "¿Qué sucede cuando finaliza mi período de prueba Demo?",
      a: "El sistema te notificará los días restantes. Al expirar, podrás renovar o elegir un plan comercial desde la sección 'Mejorar Plan' para continuar operando sin interrupción.",
    },
    {
      q: "¿Los técnicos pueden subir evidencias fotográficas desde el móvil?",
      a: "Sí. Dentro del detalle de cada orden, el técnico puede adjuntar fotografías y notas en tiempo real a través del navegador web o la app móvil en desarrollo.",
    },
    {
      q: "¿Cómo restablezco la contraseña de un empleado?",
      a: "El usuario con rol Dueño o Jefe puede acceder a 'Ver personal', ubicar al empleado y solicitar el restablecimiento o asignación de una nueva clave temporal.",
    },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6 animate-fade-in text-brand-text">
      {/* Encabezado */}
      <header className="space-y-1.5">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-accent/15 text-brand-accent text-xs font-semibold">
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Centro de Ayuda y Asistencia</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Soporte Técnico GOSYT
        </h1>
        <p className="text-sm text-brand-text-muted max-w-2xl">
          Estamos aquí para ayudarte a resolver cualquier duda operativa,
          configuración de equipo o incidencia técnica.
        </p>
      </header>

      {/* Canales Principales de Contacto */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {/* Canal 1: WhatsApp Oficial */}
        <div className="bg-brand-card border border-brand-border rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col justify-between hover:border-emerald-500/50 transition-all">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="p-3 bg-emerald-500/15 text-emerald-500 rounded-xl">
                <MessageSquare className="w-6 h-6" />
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-500/10 px-2.5 py-1 rounded-full">
                <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                En línea
              </span>
            </div>
            <div>
              <h2 className="text-lg font-bold">Atención vía WhatsApp</h2>
              <p className="text-xs text-brand-text-muted mt-1 leading-relaxed">
                Respuesta directa e inmediata con nuestro equipo de ingenieros
                de soporte.
              </p>
              <div className="mt-2 text-sm font-semibold text-brand-text">
                {whatsappNumber}
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-brand-border/60">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-all shadow-xs cursor-pointer"
            >
              <span>Abrir chat de WhatsApp</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Canal 2: Correo Electrónico */}
        <div className="bg-brand-card border border-brand-border rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col justify-between hover:border-brand-accent/50 transition-all">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="p-3 bg-brand-accent/15 text-brand-accent rounded-xl">
                <Mail className="w-6 h-6" />
              </div>
              <span className="text-xs text-brand-text-muted font-medium bg-brand-bg px-2.5 py-1 rounded-full border border-brand-border">
                Mesa de ayuda
              </span>
            </div>
            <div>
              <h2 className="text-lg font-bold">Correo Corporativo</h2>
              <p className="text-xs text-brand-text-muted mt-1 leading-relaxed">
                Para solicitudes formales, facturación especial o envío de
                documentos técnicos.
              </p>
              <div className="mt-2 text-sm font-semibold text-brand-accent font-mono break-all">
                {supportEmail}
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-brand-border/60 flex flex-col sm:flex-row gap-2">
            <a
              href={`mailto:${supportEmail}?subject=Solicitud%20de%20Soporte%20GOSYT`}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-brand-accent hover:bg-brand-accent/90 text-brand-dark font-bold text-sm transition-all shadow-xs cursor-pointer"
            >
              <Mail className="w-4 h-4" />
              <span>Enviar correo</span>
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl border border-brand-border bg-brand-bg hover:bg-brand-card text-brand-text text-sm font-medium transition-all cursor-pointer"
              title="Copiar correo"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-500" />
                  <span className="text-emerald-500 text-xs font-semibold">
                    Copiado
                  </span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-brand-text-muted" />
                  <span className="text-xs">Copiar</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Buzón de Feedback y Sugerencias */}
      <div className="bg-brand-card border border-brand-border rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-brand/10 text-brand rounded-xl">
              <Lightbulb className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold">
                Buzón de Feedback y Nuevas Funciones
              </h2>
              <p className="text-xs text-brand-text-muted">
                Cuéntanos qué función necesita tu empresa para crecer con GOSYT.
              </p>
            </div>
          </div>
          <a
            href="https://wa.me/573107729036?text=Hola%20equipo%20GOSYT,%20tengo%20una%20sugerencia%20para%20la%20plataforma:"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 hover:underline"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Enviar idea por WhatsApp
          </a>
        </div>

        <form onSubmit={handleFeedbackSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <div>
            <label htmlFor="fb-category" className="block text-xs font-semibold text-brand-text-muted mb-1">
              Tipo
            </label>
            <select
              id="fb-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
              className="w-full px-3 py-2.5 text-sm bg-brand-bg border border-brand-border rounded-xl text-brand-text focus:outline-none focus:border-brand"
            >
              <option value="nueva_funcion">Nueva función</option>
              <option value="mejora">Mejora de algo actual</option>
              <option value="error">Reportar un error</option>
              <option value="otro">Otro comentario</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="fb-subject" className="block text-xs font-semibold text-brand-text-muted mb-1">
              Asunto *
            </label>
            <input
              id="fb-subject"
              type="text"
              maxLength={120}
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Ej: Adjuntar fotos al cerrar orden / Exportar reporte PDF..."
              className="w-full px-3.5 py-2.5 text-sm bg-brand-bg border border-brand-border rounded-xl text-brand-text focus:outline-none focus:border-brand"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="fb-message" className="block text-xs font-semibold text-brand-text-muted mb-1">
              Cuéntanos los detalles *
            </label>
            <textarea
              id="fb-message"
              rows={3}
              maxLength={2000}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="¿Cómo ayudaría esto a tu equipo en el día a día?"
              className="w-full px-3.5 py-2.5 text-sm bg-brand-bg border border-brand-border rounded-xl text-brand-text focus:outline-none focus:border-brand"
            />
          </div>

          <div className="md:col-span-3 flex justify-end">
            <button
              type="submit"
              disabled={createFeedbackMutation.isPending || !subject.trim() || !message.trim()}
              className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-light transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
              {createFeedbackMutation.isPending ? "Enviando..." : "Enviar Feedback"}
            </button>
          </div>
        </form>
      </div>

      {/* Disponibilidad y Nota Fase 2 */}
      <div className="bg-brand-card/60 border border-brand-border rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5 text-brand-text-muted">
          <Clock className="w-4 h-4 text-brand-accent shrink-0" />
          <span>
            <strong className="text-brand-text">Horario de atención:</strong>{" "}
            Lunes a Sábado, 7:00 AM – 7:00 PM (Hora Colombia / Bogotá)
          </span>
        </div>
        <div className="flex items-center gap-2 text-brand-accent font-medium">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>Sistema de tickets con SLAs planificado para la Fase 2</span>
        </div>
      </div>

      {/* Preguntas Frecuentes */}
      <section className="space-y-4 pt-2">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-brand-accent" />
          <h2 className="text-lg font-bold">Preguntas frecuentes</h2>
        </div>

        <div className="space-y-2.5">
          {faqs.map((faq, idx) => {
            const isOpen = activeFaq === idx;
            return (
              <div
                key={faq.q}
                className="bg-brand-card border border-brand-border rounded-xl overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setActiveFaq(isOpen ? null : idx)}
                  className="w-full p-4 flex items-center justify-between gap-4 text-left font-semibold text-sm hover:bg-brand-bg/50 transition-colors cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-brand-text-muted shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-brand-accent" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 pt-1 text-xs sm:text-sm text-brand-text-muted leading-relaxed border-t border-brand-border/40">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
