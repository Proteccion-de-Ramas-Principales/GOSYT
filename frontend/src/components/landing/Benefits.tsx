import { MessageSquare, Camera, Smartphone, WifiOff} from "lucide-react";
import { Reveal, SectionHeader } from "./SectionHeader";

const items = [
  { icon: MessageSquare, title: "Chat en tiempo real", desc: "Comunicación directa entre oficina y técnicos." },
  { icon: Camera, title: "Evidencias multimedia", desc: "Fotos adjuntas a cada orden." },
  { icon: Smartphone, title: "App móvil(muy pronto)", desc: "Android. Optimizada para campo, rápida y ligera." },
  { icon: WifiOff, title: "Modo Offline", desc: "Tus técnicos siguen operando sin conexión, sin perder datos." },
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
                <div className="size-11 rounded-xl bg-brand/10 grid place-items-center group-hover:bg-gradient-brand transition-colors">
                  <it.icon className="size-5 text-brand group-hover:text-primary-foreground transition-colors" />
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