import { Reveal, SectionHeader } from "./SectionHeader";

const items = [
  {
    quote: "Pasamos de 40% a 92% de SLA en menos de 3 meses. GOSYT ordenó toda nuestra operación de mantenimiento.",
    name: "María Salcedo",
    role: "Gerente de Operaciones",
    company: "TecnoServ · Mantenimiento industrial",
    initials: "MS",
  },
  {
    quote: "La visibilidad en tiempo real cambió la forma en que tomamos decisiones con nuestros tecnicos o lideres de mantenimiento en campo. Queda todo registrado evidencias, anotaciones y los cambios de estado de los servicios.",
    name: "Carlos Núñez",
    role: "Director de Obra/Proyectos",
    company: "Contructora Global",
    initials: "CG",
  },
  {
    quote: "Revisamos rapidamente los retrasos y la informacion de avance. Eso, para nuestro negocio de instalaciones electricas, no tiene precio.",
    name: "Andrea Vargas",
    role: "CEO",
    company: "ElectroGlobal · Instalaciones eléctricas",
    initials: "EG",
  },
];


export function Testimonials() {
  return (
    <section id="testimonios" className="py-24 px-4">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          eyebrow="Testimonios"
          title={<>Equipos que ya operan con <span className="text-gradient-brand">inteligencia</span>.</>}
        />
        <div className="mt-14 grid md:grid-cols-3 gap-4">
          {items.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.1}>
              <figure className="h-full rounded-2xl border border-border bg-card p-6 shadow-soft hover:shadow-elegant transition-shadow">
                <div className="text-3xl font-display text-brand leading-none">"</div>
                <blockquote className="mt-2 text-foreground/90 leading-relaxed">{t.quote}</blockquote>
                <figcaption className="mt-6 flex items-center gap-3 pt-5 border-t border-border">
                  <div className="size-10 rounded-full bg-gradient-brand grid place-items-center text-primary-foreground text-sm font-semibold">
                    {t.initials}
                  </div>
                  <div>
                    <div className="text-sm font-semibold">{t.name}</div>
                    <div className="text-xs text-muted-foreground">{t.role} · {t.company}</div>
                  </div>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}