import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Headphones,
  MessageSquare,
  Rocket,
  UserPlus,
} from "lucide-react";
import Modal from "@/components/common/Modal";

export function getOnboardingStorageKey(userId: number): string {
  return `gosyt_onboarding_seen_${userId}`;
}

interface GuideStep {
  title: string;
  description: string;
  actionLabel: string;
  to: string;
  icon: typeof ClipboardList;
}

const MANAGER_STEPS: GuideStep[] = [
  {
    title: "1. Registra a tu equipo",
    description:
      "Carga técnicos o jefes de área de forma individual o masiva con Excel/CSV.",
    actionLabel: "Ir a Cargar personal",
    to: "/dashboard/created-empleado",
    icon: UserPlus,
  },
  {
    title: "2. Crea tu primera orden de trabajo",
    description:
      "Define título, prioridad, fecha límite y asigna a uno o varios técnicos.",
    actionLabel: "Ir a Órdenes",
    to: "/dashboard/work-orders",
    icon: ClipboardList,
  },
  {
    title: "3. Coordina en tiempo real",
    description:
      "Designa un líder operativo en cada orden y usa el chat interno para dar seguimiento.",
    actionLabel: "Ver Órdenes",
    to: "/dashboard/work-orders",
    icon: MessageSquare,
  },
  {
    title: "4. Soporte privado y sugerencias",
    description:
      "¿Necesitas ayuda o una función nueva? Escríbenos desde Soporte técnico.",
    actionLabel: "Ir a Soporte",
    to: "/dashboard/soporte",
    icon: Headphones,
  },
];

const TECHNICIAN_STEPS: GuideStep[] = [
  {
    title: "1. Revisa tus órdenes asignadas",
    description:
      "Consulta prioridades, fechas límite y detalles técnicos desde Órdenes de trabajo.",
    actionLabel: "Ver mis Órdenes",
    to: "/dashboard/work-orders",
    icon: ClipboardList,
  },
  {
    title: "2. Actualiza el avance en tiempo real",
    description:
      "Cambia el estado de la orden al iniciar o completar el trabajo asignado.",
    actionLabel: "Ir a Órdenes",
    to: "/dashboard/work-orders",
    icon: CheckCircle2,
  },
  {
    title: "3. Comunícate en el chat de la orden",
    description:
      "Reporta novedades o dudas directamente al supervisor dentro de cada orden.",
    actionLabel: "Abrir Órdenes",
    to: "/dashboard/work-orders",
    icon: MessageSquare,
  },
  {
    title: "4. Soporte técnico",
    description:
      "Si tienes algún inconveniente con la app, contáctanos desde Soporte técnico.",
    actionLabel: "Ir a Soporte",
    to: "/dashboard/soporte",
    icon: Headphones,
  },
];

interface OnboardingGuideModalProps {
  userId?: number;
  userRole?: string;
  userName?: string;
  onClose: () => void;
}

export default function OnboardingGuideModal({
  userId,
  userRole,
  userName,
  onClose,
}: OnboardingGuideModalProps) {
  const navigate = useNavigate();
  const isManager = userRole === "owner" || userRole === "jefe";
  const steps = isManager ? MANAGER_STEPS : TECHNICIAN_STEPS;

  const markAsSeen = () => {
    if (userId) {
      localStorage.setItem(getOnboardingStorageKey(userId), "true");
    }
  };

  const handleDismissForever = () => {
    markAsSeen();
    onClose();
  };

  const handleStepClick = (to: string) => {
    markAsSeen();
    onClose();
    navigate(to);
  };

  return (
    <Modal
      onClose={handleDismissForever}
      title={userName ? `¡Bienvenido a GOSYT, ${userName}!` : "¡Bienvenido a GOSYT!"}
    >
      <div className="space-y-4 text-sm">
        <div className="flex items-start gap-3 rounded-xl border border-brand-accent/30 bg-brand-accent/10 p-3.5">
          <Rocket className="w-5 h-5 text-brand-accent shrink-0 mt-0.5" />
          <p className="text-xs text-brand-text leading-relaxed">
            {isManager
              ? "Sigue estos 4 pasos rápidos para poner en marcha tu operación de mantenimiento."
              : "Aquí tienes los 4 pasos clave para gestionar tus órdenes asignadas."}
          </p>
        </div>

        <ol className="space-y-2.5">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <li
                key={step.title}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-gray-100 bg-slate-50/80 p-3"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="p-2 rounded-lg bg-brand/10 text-brand shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-xs sm:text-sm text-brand-text">
                      {step.title}
                    </p>
                    <p className="text-xs text-brand-text-muted leading-snug mt-0.5">
                      {step.description}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleStepClick(step.to)}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-brand/25 bg-white px-3 py-1.5 text-xs font-semibold text-brand hover:bg-brand hover:text-white transition shrink-0 cursor-pointer"
                >
                  <span>{step.actionLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </li>
            );
          })}
        </ol>

        <div className="flex items-center justify-between gap-2 pt-3 border-t border-gray-100">
          <span className="text-[11px] text-brand-text-muted">
            Puedes volver a ver esta guía en <strong>Soporte técnico</strong>.
          </span>
          <button
            type="button"
            onClick={handleDismissForever}
            className="px-4 py-2 rounded-xl bg-brand text-white text-xs font-semibold hover:bg-brand-light transition cursor-pointer shrink-0"
          >
            Entendido, no volver a mostrar
          </button>
        </div>
      </div>
    </Modal>
  );
}
