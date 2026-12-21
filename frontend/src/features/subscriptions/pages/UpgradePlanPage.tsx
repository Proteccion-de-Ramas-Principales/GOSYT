import React, { useEffect, useState } from "react";
import { useStripe } from "@/features/subscriptions/hooks/useStripe";
import { useAuth } from "@/contexts/AuthContexts";
import {
  Check,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Users,
  Loader2,
  HelpCircle,
  Clock,
} from "lucide-react";

import VisaIcon from "@/assets/visa.svg";
import MastercardIcon from "@/assets/mastercard.svg";
import AmericanExpressIcon from "@/assets/americanexpress.svg";

interface PlanMetadata {
  displayName: string;
  tagline: string;
  badge?: string;
  features: string[];
  isPopular?: boolean;
}

const PLAN_METADATA: Record<string, PlanMetadata> = {
  basic: {
    displayName: "Emprendedor",
    tagline:
      "Para equipos pequeños que empiezan a profesionalizar su operación.",
    features: [
      "Hasta 8 usuarios técnicos activos",
      "Hasta 80 órdenes de trabajo mensuales",
      "Chat interno por cada orden",
      "Designación de líderes",
      "Alertas de vencimiento y semáforo de SLA",
      "Soporte por correo electrónico",
      "App móvil (Fase 2)",
    ],
  },
  intermediate: {
    displayName: "Profesional",
    tagline: "Para operaciones en crecimiento y equipos técnicos consolidados.",
    badge: "Más Recomendado",
    isPopular: true,
    features: [
      "Hasta 20 usuarios técnicos activos",
      "Hasta 160 órdenes de trabajo mensuales",
      "Chat en tiempo real y evidencias fotográficas",
      "Designación de líderes",
      "Alertas de vencimiento y semáforo de SLA",
      "Soporte técnico prioritario",
      "App móvil (Fase 2)",
      "Acceso anticipado a Mapa en tiempo real (Fase 2)",
      "Acceso anticipado a Gestión de inventario (Fase 2)",
      "Acceso anticipado a Reportes en Excel y PDF (Fase 2)",
    ],
  },
  advanced: {
    displayName: "Empresarial",
    tagline: "Para operaciones multiempresa con alta demanda operativa.",
    badge: "Máxima Capacidad",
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
  },
};

const PLAN_ORDER = ["basic", "intermediate", "advanced"];

const UpgradePlanPage: React.FC = () => {
  const { fetchPlans, createCheckoutSessionPlan } = useStripe();
  const { subscription, company } = useAuth();
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingPlanId, setProcessingPlanId] = useState<number | null>(null);

  useEffect(() => {
    const loadPlans = async () => {
      const data = await fetchPlans();
      if (data && Array.isArray(data)) {
        // Excluimos plan demo y ordenamos: basic -> intermediate -> advanced
        const sorted = data
          .filter((p: any) => p.name?.toLowerCase() !== "demo")
          .sort((a: any, b: any) => {
            const idxA = PLAN_ORDER.indexOf(a.name?.toLowerCase());
            const idxB = PLAN_ORDER.indexOf(b.name?.toLowerCase());
            if (idxA !== -1 && idxB !== -1) return idxA - idxB;
            return Number(a.priceMonthly || 0) - Number(b.priceMonthly || 0);
          });
        setPlans(sorted);
      }
      setLoading(false);
    };
    loadPlans();
  }, []);

  const handleSelectPlan = async (plan: any) => {
    if (processingPlanId) return;
    setProcessingPlanId(plan.id);
    try {
      await createCheckoutSessionPlan(plan);
    } finally {
      setProcessingPlanId(null);
    }
  };

  // Cálculo de días restantes de demo
  const daysRemaining = subscription?.expiresAt
    ? Math.max(
        0,
        Math.ceil(
          (new Date(subscription.expiresAt).getTime() - Date.now()) /
            (1000 * 60 * 60 * 24),
        ),
      )
    : null;

  const currentPlanName = subscription?.plan?.name?.toLowerCase() || "demo";

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-8 text-center">
        <Loader2 className="w-10 h-10 animate-spin text-brand mb-4" />
        <h3 className="text-lg font-semibold text-slate-800">
          Cargando planes disponibles...
        </h3>
        <p className="text-sm text-slate-500 mt-1">
          Obteniendo tarifas actualizadas de GOSYT
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-16 max-w-7xl mx-auto px-4 sm:px-6">
      {/* Banner de bienvenida / estado actual */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand/10 text-brand-dark text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="size-3.5 text-brand" /> Planes Comerciales
            GOSYT
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Escala la capacidad de tu equipo técnico
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Elige el plan ideal para {company?.companyName || "tu empresa"}.
            Potencia tu operación con más técnicos, soporte prioritario y
            control en tiempo real.
          </p>
        </div>

        {/* Resumen de plan activo */}
        <div className="w-full lg:w-auto bg-slate-50 rounded-xl p-4 border border-slate-200/80 flex items-center gap-4 shrink-0">
          <div className="size-11 rounded-lg bg-brand/15 text-brand-dark flex items-center justify-center font-bold">
            <Clock className="size-5 text-brand" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-medium">
              Estado actual
            </div>
            <div className="text-sm font-bold text-slate-900 capitalize">
              Plan {currentPlanName}
            </div>
            {daysRemaining !== null && currentPlanName === "demo" && (
              <div className="text-xs text-amber-600 font-medium">
                {daysRemaining} días restantes de prueba
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Grilla de planes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch pt-4">
        {plans.map((plan) => {
          const key = plan.name?.toLowerCase() || "";
          const meta = PLAN_METADATA[key] || {
            displayName: plan.name,
            tagline:
              plan.description || "Plan optimizado para tu equipo técnico.",
            features: [
              plan.maxUsers
                ? `Hasta ${plan.maxUsers} usuarios técnicos`
                : "Usuarios técnicos ilimitados",
              "Órdenes de trabajo ilimitadas",
              "Soporte técnico GOSYT",
            ],
          };

          const isCurrent = currentPlanName === key;
          const currentIdx = PLAN_ORDER.indexOf(currentPlanName);
          const planIdx = PLAN_ORDER.indexOf(key);
          const isDowngrade =
            currentIdx !== -1 && planIdx !== -1 && planIdx < currentIdx;
          const isProcessing = processingPlanId === plan.id;
          const isFeatured = meta.isPopular;

          return (
            <div
              key={plan.id}
              className={`relative bg-white rounded-3xl p-7 sm:p-8 flex flex-col justify-between transition-all duration-300 ${
                isFeatured
                  ? "border-2 border-brand shadow-xl shadow-brand/10 lg:-translate-y-2 ring-4 ring-brand/10"
                  : "border border-slate-200/90 shadow-sm hover:shadow-md hover:border-slate-300"
              }`}
            >
              {/* Badge superior para plan destacado */}
              {isFeatured && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-brand text-slate-950 px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-md flex items-center gap-1.5">
                  <Sparkles size={12} className="fill-slate-950" />
                  {meta.badge || "Más Recomendado"}
                </div>
              )}

              {/* Encabezado del plan */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xl font-bold text-slate-900">
                    {meta.displayName}
                  </h3>
                  {plan.name && (
                    <span className="text-[11px] font-mono uppercase px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-semibold">
                      {plan.name}
                    </span>
                  )}
                </div>

                <p className="mt-2 text-xs sm:text-sm text-slate-500 leading-relaxed min-h-10">
                  {meta.tagline}
                </p>

                {/* Precio */}
                <div className="mt-5 pb-5 border-b border-slate-100 flex items-baseline gap-1.5">
                  <span className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">
                    ${Number(plan.priceMonthly || 0).toFixed(0)}
                  </span>
                  <span className="text-sm font-semibold text-slate-500">
                    /mes
                  </span>
                </div>

                {/* Capacidad destacada */}
                <div className="mt-5">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-100 text-slate-700 text-xs font-medium w-full">
                    <Users size={14} className="text-brand shrink-0" />
                    <span>
                      {plan.maxUsers
                        ? `Hasta ${plan.maxUsers} técnicos simultáneos`
                        : "Técnicos y administradores ilimitados"}
                    </span>
                  </div>
                </div>

                {/* Lista de características */}
                <div className="mt-6 space-y-3">
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Incluye:
                  </div>
                  <ul className="space-y-2.5">
                    {meta.features.map((feature, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-snug"
                      >
                        <div
                          className={`size-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                            isFeatured
                              ? "bg-brand/20 text-brand-dark"
                              : "bg-emerald-50 text-emerald-600"
                          }`}
                        >
                          <Check size={12} className="stroke-3" />
                        </div>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Botón de acción */}
              <div className="mt-8 pt-6 border-t border-slate-100">
                {isCurrent ? (
                  <button
                    disabled
                    className="w-full py-3.5 px-5 rounded-xl font-bold text-sm bg-slate-100 text-slate-400 cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <Check size={16} /> Tu plan actual
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSelectPlan(plan)}
                    disabled={isProcessing}
                    className={`w-full py-3.5 px-5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer shadow-xs ${
                      isFeatured
                        ? "bg-brand hover:bg-brand-light text-slate-950 shadow-brand/20 hover:shadow-md"
                        : "bg-slate-900 hover:bg-slate-800 text-white hover:shadow-md"
                    } ${isProcessing ? "opacity-75 cursor-wait" : ""}`}
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Conectando con Stripe...</span>
                      </>
                    ) : (
                      <>
                        <span>
                          {isDowngrade
                            ? "Cambiar a este plan"
                            : "Mejorar a este plan"}
                        </span>
                        <ArrowRight
                          size={16}
                          className="transition-transform group-hover:translate-x-1"
                        />
                      </>
                    )}
                  </button>
                )}
                <div className="mt-2 text-center text-[11px] text-slate-400">
                  Facturación mensual · Cancela cuando quieras
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer de seguridad y pasarela Stripe */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-xs text-center space-y-4">
        <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-emerald-600" />
            <span>
              Transacciones cifradas de 256 bits con <strong>Stripe</strong>
            </span>
          </div>
          <div className="hidden sm:block text-slate-300">•</div>
          <div>Activación inmediata al completar el pago</div>
          <div className="hidden sm:block text-slate-300">•</div>
          <div>Sin contratos ni cláusulas de permanencia</div>
        </div>

        {/* Tarjetas aceptadas */}
        <div className="flex items-center justify-center gap-4 pt-2 opacity-70 grayscale hover:grayscale-0 transition-all">
          <img src={VisaIcon} alt="Visa" className="h-6 object-contain" />
          <img
            src={MastercardIcon}
            alt="Mastercard"
            className="h-6 object-contain"
          />
          <img
            src={AmericanExpressIcon}
            alt="American Express"
            className="h-6 object-contain"
          />
        </div>

        <p className="text-xs text-slate-400 max-w-lg mx-auto">
          ¿Tienes un equipo de más de 50 técnicos o requieres facturación
          corporativa personalizada?{" "}
          <a
            href="https://wa.me/573107729036?text=Hola,%20deseo%20un%20plan%20corporativo%20personalizado%20para%20GOSYT"
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-dark font-semibold hover:underline inline-flex items-center gap-1"
          >
            <HelpCircle size={12} /> Contacta a soporte comercial
          </a>
        </p>
      </div>
    </div>
  );
};

export default UpgradePlanPage;
