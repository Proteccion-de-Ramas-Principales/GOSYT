import { motion } from "framer-motion";
import {
  Users,
  ClipboardList,
  HardHat,
  Brain,
  FileBarChart,
} from "lucide-react";
import { SectionHeader } from "./SectionHeader";

const flow = [
  { icon: Users, label: "Clientes", desc: "Solicitudes y portal" },
  { icon: ClipboardList, label: "Órdenes", desc: "Asignación automática" },
  { icon: HardHat, label: "Técnicos", desc: "App móvil y ruta" },
  { icon: Brain, label: "IA", desc: "Análisis y predicción" },
  { icon: FileBarChart, label: "Reportes", desc: "KPIs y SLA" },
];

export function Solution() {
  return (
    <section id="solucion" className="py-24 px-4 relative overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-gradient-hero opacity-60" />
      <div className="mx-auto max-w-5xl">
        <SectionHeader
          eyebrow="La solución"
          title={
            <>
              Todo conectado desde{" "}
              <span className="text-gradient-brand">un solo lugar</span>.
            </>
          }
          description="Un flujo continuo donde cada interacción alimenta a la siguiente. Sin silos, sin duplicidad, sin caos."
        />

        <div className="mt-16 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {flow.map((step, i) => (
            <motion.div
              key={step.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="glass rounded-2xl p-5 flex flex-col items-start gap-3 relative"
            >
              <div className="flex items-center justify-between w-full">
                <div className="size-12 rounded-xl bg-gradient-brand grid place-items-center shadow-elegant">
                  <step.icon className="size-5 text-primary-foreground" />
                </div>
                <div className="text-xs font-mono text-brand">0{i + 1}</div>
              </div>
              <div>
                <div className="font-semibold">{step.label}</div>
                <div className="text-sm text-muted-foreground">{step.desc}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
