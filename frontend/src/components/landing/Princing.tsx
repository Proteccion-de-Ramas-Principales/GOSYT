import { useState } from "react";
import { Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContexts";
import Button from "../common/Button";
import { Reveal, SectionHeader } from "./SectionHeader";
import { TryDemoModal } from "./TryDemoModal";
import { LeadModal } from "@/features/lead/components/LeadModal";

const plans = [
  {
    name: "Emprendedor",
    price: "$20",
    period: "/mes",
    desc: "Para equipos pequeños que empiezan a profesionalizar su operación.",
    cta: "Comenzar",
    features: [
      "Hasta 8 usuarios",
      "Hasta 160 órdenes de trabajo mensuales",
      "Chat interno por cada orden",
      "Designación de líderes",
      "Alertas de vencimiento y semáforo de SLA",
      "Soporte por correo electrónico",
      "App móvil (Fase 2)",
      "Soporte",
    ],
  },
  {
    name: "Profesional",
    price: "$60",
    period: "/mes",
    desc: "Para operaciones en crecimiento y equipos técnicos consolidados.",
    features: [
      "Hasta 20 usuarios",
      "Hasta 160 órdenes de trabajo mensuales",
      "Chat en tiempo real y evidencias fotográficas",
      "Designación de líderes",
      "Alertas de vencimiento y semáforo de SLA",
      "Soporte tecnico prioritario",
      "App móvil (Fase 2)",
      "Acceso anticipado a Mapa en tiempo real (Fase 2)",
      "Acceso anticipado a Gestión de inventario (Fase 2)",
      "Acceso anticipado a Reportes en Excel y PDF (Fase 2)",
    ],
    cta: "Comenzar",
    featured: true,
  },
  {
    name: "Empresas",
    price: "$110",
    period: "/mes",
    desc: "Para operaciones multiempresa de alta exigencia.",
    features: [
      "10-50 usuarios y más",
      "Hasta +400  Órdenes de trabajo mensuales",
      "Chat en tiempo real y evidencias fotográficas",
      "Designación de líderes",
      "Alertas de vencimiento y semáforo de SLA",
      "Supervisión avanzada y auditoría completa",
      "Múltiples sedes operativas",
      "Soporte prioritario 24/7 y asesor dedicado",
      "App móvil (Fase 2)",
      "Acceso anticipado a Mapa en tiempo real (Fase 2)",
      "Acceso anticipado a Gestión de inventario (Fase 2)",
      "Acceso anticipado a Reportes en Excel y PDF (Fase 2)",
      "Acceso anticipado a IA y ERP (Fase 2)",
    ],
    cta: "Comenzar",
  },
];

export function Pricing() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState<{
    name: string;
    price: string;
    period: string;
  } | null>(null);
  const [isTryDemoOpen, setIsTryDemoOpen] = useState(false);
  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false);

  const handleSelectPlan = (plan: (typeof plans)[number]) => {
    if (isAuthenticated) {
      navigate("/dashboard/upgrade");
    } else {
      setSelectedPlan(plan);
      setIsTryDemoOpen(true);
    }
  };

  return (
    <section id="precios" className="py-24 px-4">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          eyebrow="Precios"
          title={
            <>
              Planes que{" "}
              <span className="text-gradient-brand">escalan contigo</span>.
            </>
          }
          description="Sin sorpresas. Sin letras chicas. Cancela cuando quieras."
        />

        <div className="mt-14 flex flex-col lg:flex-row items-center justify-center gap-6">
          {plans.map((p, i) => (
            <Reveal key={p.name} delay={i * 0.08}>
              <div
                className={`relative h-full w-full max-w-[20rem] rounded-2xl border p-7 flex flex-col ${
                  p.featured
                    ? "border-transparent bg-gradient-dark text-white shadow-elegant lg:-translate-y-4"
                    : "border-border bg-card"
                }`}
              >
                {p.featured && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-brand px-3 py-1 text-xs font-medium text-primary-foreground shadow-elegant">
                    Más popular
                  </div>
                )}
                <div>
                  <h3 className="font-display text-xl font-semibold">
                    {p.name}
                  </h3>
                  <p
                    className={`mt-2 text-sm ${p.featured ? "text-white/70" : "text-muted-foreground"}`}
                  >
                    {p.desc}
                  </p>
                </div>
                <div className="mt-5 flex items-baseline gap-1">
                  <span className="font-display text-4xl font-semibold">
                    {p.price}
                  </span>
                  <span
                    className={
                      p.featured ? "text-white/60" : "text-muted-foreground"
                    }
                  >
                    {p.period}
                  </span>
                </div>
                <ul className="mt-6 space-y-2.5 flex-1">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm">
                      <Check
                        className={`size-4 mt-0.5 shrink-0 ${p.featured ? "text-brand" : "text-success"}`}
                      />
                      <span className={p.featured ? "text-white/85" : ""}>
                        {f}
                      </span>
                    </li>
                  ))}
                </ul>
                <Button
                  onClick={() => handleSelectPlan(p)}
                  className={`mt-7 h-11 ${
                    p.featured
                      ? "bg-gradient-brand text-primary-foreground hover:opacity-95 shadow-elegant"
                      : "bg-gradient-dark text-background hover:bg-foreground/90"
                  }`}
                >
                  {p.cta}
                </Button>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Modal persuasivo para probar la demo antes de comprar */}
      <TryDemoModal
        isOpen={isTryDemoOpen}
        onClose={() => setIsTryDemoOpen(false)}
        selectedPlan={selectedPlan}
        onOpenLeadModal={() => setIsLeadModalOpen(true)}
      />

      {/* Modal oficial de registro de Lead/Demo */}
      <LeadModal
        isOpen={isLeadModalOpen}
        onClose={() => setIsLeadModalOpen(false)}
      />
    </section>
  );
}
