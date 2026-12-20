import { X, MessageSquare, Mail, Clock, ShieldCheck } from "lucide-react";

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SupportModal({ isOpen, onClose }: SupportModalProps) {
  if (!isOpen) return null;

  const whatsappUrl =
    "https://wa.me/573107729036?text=Hola,%20equipo%20de%20soporte%20GOSYT,%20necesito%20asistencia%20t%C3%A9cnica%20con%20mi%20cuenta.";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-brand-card border border-brand-border rounded-2xl max-w-md w-full p-6 shadow-2xl relative text-brand-text">
        {/* Botón cerrar */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-brand-text-muted hover:text-brand-text hover:bg-brand-bg transition-colors cursor-pointer"
          aria-label="Cerrar modal de soporte"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Encabezado */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-brand-accent/15 text-brand-accent rounded-xl">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold">Soporte Técnico GOSYT</h2>
            <p className="text-xs text-brand-text-muted">
              Canal oficial de atención para incidencias operativas
            </p>
          </div>
        </div>

        {/* Canales disponibles */}
        <div className="space-y-3 my-5">
          {/* WhatsApp Directo */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-semibold transition-all group"
          >
            <div className="flex items-center gap-3">
              <span className="size-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <div>
                <div className="text-sm">Atención por WhatsApp</div>
                <div className="text-[11px] text-brand-text-muted font-normal">
                  Respuesta inmediata de nuestro equipo técnico
                </div>
              </div>
            </div>
            <span className="text-xs bg-emerald-500 text-white px-2.5 py-1 rounded-lg shadow-xs group-hover:scale-105 transition-transform">
              Abrir chat
            </span>
          </a>

          {/* Correo Electrónico */}
          <div className="p-3.5 rounded-xl bg-brand-bg border border-brand-border flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-brand-accent shrink-0" />
              <div>
                <div className="text-xs font-semibold">Correo de Soporte</div>
                <div className="text-[11px] text-brand-text-muted">
                  soporte@gosyt.com
                </div>
              </div>
            </div>
            <a
              href="mailto:soporte@gosyt.com?subject=Solicitud%20de%20Soporte%20GOSYT"
              className="text-xs text-brand-accent hover:underline font-medium"
            >
              Enviar correo
            </a>
          </div>
        </div>

        {/* Horario y Nota Fase 2 */}
        <div className="pt-3 border-t border-brand-border/60 space-y-2 text-xs text-brand-text-muted">
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-brand-text-muted shrink-0" />
            <span>Horario de atención: Lunes a Sábado, 7:00 AM - 7:00 PM</span>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-brand-accent/90">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>
              El sistema automatizado de tickets internos está planificado para
              la Fase 2.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
