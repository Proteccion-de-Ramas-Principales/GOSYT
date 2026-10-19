import { useState } from "react";
import { motion } from "framer-motion";
import Button from "../common/Button";
import { LeadModal } from "@/features/lead/components/LeadModal";


export function CTA() {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  
    const openModal = () => {
      setIsModalOpen(true);
    };
  
    const closedModal = () => {
      setIsModalOpen(false);
    };
  return (
    <section className="px-4 py-24">
      <div className="mx-auto max-w-6xl">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-dark p-10 sm:p-16 text-center text-white shadow-elegant">
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "linear-gradient(rgba(0,183,198,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(0,183,198,0.4) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
              maskImage: "radial-gradient(ellipse at center, black, transparent 70%)",
            }}
          />
          <div className="absolute -top-32 -right-32 size-96 rounded-full bg-brand/30 blur-3xl" />
          <div className="absolute -bottom-32 -left-32 size-96 rounded-full bg-brand-2/30 blur-3xl" />

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-tight"
          >
            Deja de administrar <span className="text-gradient-brand">el caos</span>.
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="relative mt-3 text-xl sm:text-2xl text-white/80"
          >
            Empieza a dirigir una operación inteligente.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative mt-8 flex flex-wrap justify-center gap-3"
          >
            <Button 
              onClick={openModal}
              size="lg" 
              variant="outline" 
              className="h-12 px-7 bg-white/5 border-white/20 text-white hover:bg-white/10 hover:text-white cursor-pointer">
              Probar gratis 20 días
            </Button>
          </motion.div>
        </div>
      </div>
      <LeadModal isOpen={isModalOpen} onClose={closedModal} />
    </section>
  );
}
