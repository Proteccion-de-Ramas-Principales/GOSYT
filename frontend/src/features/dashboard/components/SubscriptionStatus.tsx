import React from 'react';
import { Calendar, ShieldCheck, AlertCircle, Info } from 'lucide-react';

interface SubscriptionStatusProps {
  status: 'trial' | 'active' | 'expired' | 'canceled';
  expiresAt: string;
  planName: string | undefined;
}

const SubscriptionStatus: React.FC<SubscriptionStatusProps> = ({ status, expiresAt, planName }) => {
  const isValidDate = Boolean(expiresAt && !isNaN(new Date(expiresAt).getTime()));
  const expiryDate = isValidDate ? new Date(expiresAt) : new Date();
  const today = new Date();
  const diffTime = expiryDate.getTime() - today.getTime();
  const diffDays = isValidDate ? Math.ceil(diffTime / (1000 * 60 * 60 * 24)) : 0;

  const statusStyles = {
    trial: {
      icon: <Info className="w-4 h-4 text-blue-600" />,
      iconBg: 'bg-blue-50',
      label: 'Prueba Gratuita',
    },
    active: {
      icon: <ShieldCheck className="w-4 h-4 text-emerald-600" />,
      iconBg: 'bg-emerald-50',
      label: 'Suscripción Activa',
    },
    expired: {
      icon: <AlertCircle className="w-4 h-4 text-rose-600" />,
      iconBg: 'bg-rose-50',
      label: 'Expirada',
    },
    canceled: {
      icon: <AlertCircle className="w-4 h-4 text-slate-500" />,
      iconBg: 'bg-slate-100',
      label: 'Cancelada',
    },
  };

  const currentStyles = statusStyles[status] || statusStyles.expired;

  return (
    <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex flex-col gap-2.5 text-slate-800">
      <div className="flex items-center gap-2.5">
        <div className={`p-2 ${currentStyles.iconBg} rounded-xl shrink-0`}>
          {currentStyles.icon}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-bold text-xs text-slate-900 truncate tracking-wide">
            Plan {planName?.toUpperCase() || 'DEMO'}
          </h3>
          <p className="text-[11px] text-slate-500 truncate">{currentStyles.label}</p>
        </div>
      </div>

      <div className="pt-2 border-t border-slate-100 flex flex-col gap-0.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
          <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="truncate">
            {isValidDate && diffDays > 0 ? `${diffDays} días restantes` : 'Expiró hoy'}
          </span>
        </div>
        <p className="text-[10px] text-slate-400 pl-5">
          {isValidDate ? `Vence: ${expiryDate.toLocaleDateString()}` : 'Sin fecha registrada'}
        </p>
      </div>
    </div>
  );
};

export default SubscriptionStatus;
