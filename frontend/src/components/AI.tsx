import { motion } from "framer-motion";
import {
  Sparkles,
  Bell,
  ShieldAlert,
  Lightbulb,
  FileSpreadsheet,
  Brain,
} from "lucide-react";
import { Reveal } from "./landing/Section";

const features = [
  {
    icon: Sparkles,
    title: "Predicción de retrasos",
    desc: "Detecta órdenes en riesgo antes del incumplimiento.",
  },
  {
    icon: Bell,
    title: "Alertas inteligentes",
    desc: "Notifica solo lo importante, en el momento exacto.",
  },
  {
    icon: ShieldAlert,
    title: "Detección de anomalías",
    desc: "Identifica patrones fuera de lo normal en la operación.",
  },
  {
    icon: Lightbulb,
    title: "Recomendaciones automáticas",
    desc: "Sugerencias para optimizar rutas, cargas y equipos.",
  },
  {
    icon: FileSpreadsheet,
    title: "Reportes ejecutivos",
    desc: "Resúmenes narrados generados por IA cada semana.",
  },
];

export function AI() {
  return (
    <section
      id="ia"
      className="py-24 px-4 bg-gradient-dark text-white relative overflow-hidden"
    >
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,183,198,0.4) 1px, transparent 1px),linear-gradient(90deg, rgba(0,183,198,0.4) 1px, transparent 1px",
          backgroundSize: "48px 48px",
          maskImage:
            "radial-gradient(ellipse at center, black, transparent 70%)",
        }}
      />
      <div className="mx-auto max-w-6xl relative">
        <div className="text-center max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 backdrop-blur px-3 py-1 text-xs"
          >
            <Brain className="size-3.5 text-brand" /> Inteligencia Artificial
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mt-4 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight"
          >
            La IA detecta problemas{" "}
            <span className="text-gradient-brand">antes que tu equipo</span>.
          </motion.h2>
          <p className="mt-4 text-white/70 text-lg">
            Un copiloto operativo que aprende de tus datos y se anticipa a lo
            que viene.
          </p>
        </div>

        <div className="mt-14 grid md:grid-cols-2 lg:grid-cols-3 gap-4 ">
            {features.map((f, i) => (
                <Reveal key={f.title} delay={i * 0.9}>
                    <div className="group h-full rounded-2xl border border-white/10 bg-white/10 backdrop-blur p-6  transition-all hover:bg-white/15 hover:-translate-y-1 ">
                       <div>
                        <f.icon className="size-7 text-primary-content "/>
                       </div>
                       <h3 className="mt-4 font-semibold">{f.title}</h3>
                       <p className="mt-1.5 text-sm text-white/60">{f.desc}</p>
                    </div>

                </Reveal>
            ))}

        </div>
      </div>
    </section>
  );
}
