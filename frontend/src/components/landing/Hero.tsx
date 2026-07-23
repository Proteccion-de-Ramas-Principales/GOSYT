import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Button from "../common/Button";
import { HeroDashboard } from "./HeroDashboard";
import { useState } from "react";
import { LeadModal } from "../../features/lead/components/LeadModal";

export function Hero() {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const openModal = () => {
    setIsModalOpen(true);
  };

  const closedModal = () => {
    setIsModalOpen(false);
  };

  return (
    <section className="relative pt-32 pb-20 overflow-hidden">
      <div
        className="absolute inset-0 -z-10 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage: "radial-gradient(ellipse at top, black, transparent 70%)",
        }}
      />
      <div className="mx-auto max-w-6xl px-4 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 backdrop-blur px-3 py-1 text-xs text-muted-foreground"
          >
            <span className="size-1.5 rounded-full bg-success animate-pulse" />{" "}
            Plataforma Inteligente de Operaciones.
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="mt-5 font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.05]"
          >
            Tu operación ya genera datos.
            <br />
            GOSYT los convierte en{" "}
            <span className="text-gradient-brand">decisiones</span>.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-5 text-lg text-muted-foreground max-w-xl"
          >
            Gestiona órdenes, técnicos, activos, clientes e inteligencia
            artificial desde una sola plataforma.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-7 flex flex-wrap gap-3"
          >
            <Button
              size="lg"
              className="bg-gradient-brand text-primary-foreground shadow-elegant hover:opacity-95 h-12 px-6"
              onClick={openModal}
            >
              Solicitar Demo <ArrowRight className="ml-1 size-4" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-12 px-6 border-foreground/15 hover:bg-card"
            >
              Iniciar Sesión
            </Button>
          </motion.div>

          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground"
          >
            {[
              " 🛡️ Pagos seguros, finzalizando Demo",
              " ⚡ Configuración rápida",
              " 🎧 Soporte incluido",
            ].map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                {t}
              </li>
            ))}
          </motion.ul>
        </div>

        <div className="relative">
          <HeroDashboard />
        </div>
      </div>
      <LeadModal isOpen={isModalOpen} onClose={closedModal} />
    </section>
  );
}
