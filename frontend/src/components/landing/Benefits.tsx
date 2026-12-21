import { BellRing, Camera, FileSpreadsheet, MessageSquare, Smartphone, WifiOff } from "lucide-react";
import { Reveal, SectionHeader } from "./SectionHeader";

interface BenefitItem {
  icon: typeof MessageSquare;
  title: string;
  desc: string;
  status?: "En construcción" | "Próximamente";
}

const items: BenefitItem[] = [
  {
    icon: MessageSquare,
    title: "Chat en tiempo real",
    desc: "Comunicación directa por cada orden entre oficina, líderes y técnicos.",
  },
  {
    icon: BellRing,
    title: "Alertas y semáforo SLA",
    desc: "Notificaciones automáticas antes de que una orden venza su plazo.",
  },
  {
    icon: FileSpreadsheet,
    title: "Carga masiva de personal",
    desc: "Importa tu equipo de técnicos y líderes en segundos desde Excel.",
  },
  {
    icon: Camera,
    title: "Evidencias multimedia",
    desc: "Fotos y documentos adjuntos a cada orden de trabajo.",
    status: "En construcción",
  },
  {
    icon: Smartphone,
    title: "App móvil nativa",
    desc: "Android optimizada para técnicos en campo, rápida y ligera.",
    status: "Próximamente",
  },
  {
    icon: WifiOff,
    title: "Modo Offline",
    desc: "Operación sin conexión con sincronización automática al recuperar señal.",
    status: "Próximamente",
  },
];

export function Benefits() {
  return (
    <section id="beneficios" className="py-24 px-4">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          eyebrow="Beneficios"
          title={<>Diseñado para operaciones <span className="text-gradient-brand">de verdad</span>.</>}
        />
        <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((it, i) => (
            <Reveal key={it.title} delay={(i % 3) * 0.08}>
              <div className="group h-full rounded-2xl border border-border bg-card p-6 transition-all hover:shadow-elegant hover:-translate-y-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="size-11 rounded-xl bg-brand/10 grid place-items-center group-hover:bg-gradient-brand transition-colors">
                    <it.icon className="size-5 text-brand group-hover:text-primary-foreground transition-colors" />
                  </div>
                  {it.status && (
                    <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                      {it.status}
                    </span>
                  )}
                </div>
                <h3 className="mt-4 font-semibold">{it.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{it.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
