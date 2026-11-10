import React from "react";
import { Link } from "react-router-dom";
import { Sparkles, ArrowRight, LogIn, X, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface TryDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedPlan: {
    name: string;
    price: string;
    period: string;
  } | null;
  onOpenLeadModal: () => void;
}

export function TryDemoModal({
  isOpen,
  onClose,
  selectedPlan,
  onOpenLeadModal,
}: TryDemoModalProps) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop con desenfoque suave */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs cursor-pointer"
        />

        {/* Contenedor del Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-100 z-10 text-slate-800"
        >
          {/* Botón cerrar */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
            aria-label="Cerrar modal"
          >
            <X size={18} />
          </button>

          {/* Encabezado e Icono */}
          <div className="flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-2xl bg-brand/10 text-brand flex items-center justify-center mb-4 shadow-xs">
              <Sparkles className="w-7 h-7" />
            </div>

            <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
              ¡Prueba GOSYT gratis antes de pagar!
            </h3>

            {selectedPlan && (
              <span className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-brand-bg text-brand-dark border border-brand-border">
                Plan de tu interés: <strong>{selectedPlan.name}</strong> ({selectedPlan.price}{selectedPlan.period})
              </span>
            )}

            <p className="mt-3 text-xs sm:text-sm text-slate-500 leading-relaxed max-w-sm">
              Para contratar un plan necesitas una empresa registrada. Te invitamos a comenzar con nuestra <strong>Demo de 20 días</strong> sin costo ni tarjetas de crédito.
            </p>
          </div>

          {/* Puntos de valor */}
          <div className="mt-5 space-y-2.5 bg-slate-50/80 rounded-2xl p-4 border border-slate-100">
            <div className="flex items-center gap-2.5 text-xs text-slate-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span><strong>20 días completos</strong> para gestionar órdenes reales y chat</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span><strong>Sin tarjeta de crédito</strong> ni cobros automáticos</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Invita a tus técnicos y prueba en tiempo real con tu equipo</span>
            </div>
          </div>

          {/* Acciones */}
          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenLeadModal();
              }}
              className="w-full py-3.5 px-4 rounded-xl bg-brand hover:bg-brand-dark text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <span>Solicitar Demo Gratis (20 días)</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* Opción si ya tiene cuenta */}
            <div className="pt-3 border-t border-slate-100 text-center">
              <p className="text-xs text-slate-500 mb-1.5">
                ¿Ya tienes una cuenta o empresa creada?
              </p>
              <Link
                to="/login?redirect=/dashboard/upgrade"
                className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-brand hover:text-brand-dark transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Inicia sesión para comprar o actualizar tu plan</span>
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

