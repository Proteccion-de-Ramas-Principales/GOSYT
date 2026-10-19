import { Phone, ClipboardX, MapPinOff, BarChart3 } from "lucide-react";
import { Reveal, SectionHeader } from "./SectionHeader";

const items = [
  {
    icon: Phone,
    title: "Llamadas constantes",
    desc: "Equipos saturados coordinando por teléfono y WhatsApp si llevar registro.",
  },
  {
    icon: ClipboardX,
    title: "Órdenes perdidas",
    desc: "Información dispersa en correos, hojas y libretas.",
  },
  {
    icon: MapPinOff,
    title: "Técnicos sin seguimiento",
    desc: "Sin visibilidad de ubicación, avance ni tiempos reales.",
  },
  {
    icon: BarChart3,
    title: "Falta de métricas",
    desc: "Decisiones a ciegas, sin KPIs ni reportes confiables.",
  },
];

export function Problem() {
  return (
    <section className="py-24 px-4">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          eyebrow="El problema"
          title={
            <>
              Cuando la operación crece,{" "}
              <span className="text-gradient-brand">
                Excel deja de funcionar
              </span>.
            </>
          }
          description="Lo que ayer era ágil, hoy se vuelve un cuello de botella. Esto pasa cuando escalas sin un sistema operativo real."
        />
        <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {items.map((it, i) => (
            <Reveal key={it.title} delay={i * 0.08}>
              <div className="group h-full rounded-2xl border border-border bg-card p-6 shadow-soft transition-all hover:-translate-y-1 hover:shadow-elegant">
                <div className="size-11 rounded-xl bg-brand/10 grid place-items-center group-hover:bg-gradient-brand transition-colors">
                  <it.icon className="size-5 text-brand group-hover:text-primary-foreground transition-colors"/>
                </div>
                <h3 className="mt-4 font-semibold text-base">{it.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {it.desc}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
