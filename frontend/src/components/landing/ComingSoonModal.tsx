import { useEffect } from "react";
import { Hammer, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ComingSoonModalProps {
  isOpen: boolean;
  onClose: () => void;
  featureName: string;
  durationMs?: number;
}

export function ComingSoonModal({
  isOpen,
  onClose,
  featureName,
  durationMs = 8000,
}: ComingSoonModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const timer = setTimeout(() => {
      onClose();
    }, durationMs);

    return () => clearTimeout(timer);
  }, [isOpen, onClose, durationMs]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop suave */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs cursor-pointer"
        />

        {/* Tarjeta del Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 15 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-sm bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-slate-100 z-10 text-center overflow-hidden"
        >
          {/* Botón cerrar */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3.5 right-3.5 p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
            aria-label="Cerrar modal"
          >
            <X size={16} />
          </button>

          {/* Icono animado */}
          <div className="w-14 h-14 mx-auto rounded-2xl bg-brand-accent/15 text-brand flex items-center justify-center mb-3.5 shadow-xs">
            <Hammer className="w-7 h-7 animate-bounce text-brand-dark" />
          </div>

          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-brand-accent/15 text-brand-dark mb-2">
            En construcción · Muy pronto
          </span>

          <h3 className="text-lg sm:text-xl font-bold text-slate-900">
            {featureName || "Módulo en desarrollo"}
          </h3>

          <p className="mt-2 text-xs sm:text-sm text-slate-500 leading-relaxed max-w-xs mx-auto">
            Esta sección se encuentra en desarrollo activo y estará disponible
            próximamente en nuestra siguiente entrega.
          </p>

          {/* Barra de progreso de cierre automático */}
          <div className="mt-5 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: "100%" }}
              animate={{ width: "0%" }}
              transition={{ duration: durationMs / 1000, ease: "linear" }}
              className="h-full bg-brand rounded-full"
            />
          </div>
          <span className="mt-1.5 block text-[10px] text-slate-400 font-mono">
            Cerrando automáticamente en {Math.round(durationMs / 1000)}s...
          </span>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
