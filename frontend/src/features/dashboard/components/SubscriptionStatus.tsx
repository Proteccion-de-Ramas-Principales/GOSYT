import React from 'react';
import { Calendar, ShieldCheck, AlertCircle } from 'lucide-react';

interface SubscriptionStatusProps {
  status: 'trial' | 'active' | 'expired' | 'canceled';
  expiresAt: string;
  planName: string | undefined;
}

const SubscriptionStatus: React.FC<SubscriptionStatusProps> = ({ status, expiresAt, planName }) => {
  const expiryDate = new Date(expiresAt);
  const today = new Date();
  const diffTime = expiryDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  const statusStyles = {
    trial: {
      bg: 'bg-blue-50',
      text: 'text-blue-700',
      icon: <AlertCircle className="w-5 h-5 text-blue-500" />,
      label: 'Prueba Gratuita',
    },
    active: {
      bg: 'bg-green-50',
      text: 'text-green-700',
      icon: <ShieldCheck className="w-5 h-5 text-green-500" />,
      label: 'Suscripción Activa',
    },
    expired: {
      bg: 'bg-red-50',
      text: 'text-red-700',
      icon: <AlertCircle className="w-5 h-5 text-red-500" />,
      label: 'Expirada',
    },
    canceled: {
      bg: 'bg-gray-50',
      text: 'text-gray-700',
      icon: <AlertCircle className="w-5 h-5 text-gray-500" />,
      label: 'Cancelada',
    },
  };

  const currentStyles = statusStyles[status] || statusStyles.expired;

  return (
    <div className={`p-4 rounded-2xl ${currentStyles.bg} flex  flex-col gap-3 items-center justify-between shadow-sm border border-opacity-20`}>
      <div className="flex items-center gap-3">
        <div className="p-2 bg-white rounded-xl shadow-inner">
          {currentStyles.icon}
        </div>
        <div>
          <h3 className={`font-bold text-sm ${currentStyles.text}`}>Plan {planName?.toUpperCase()}</h3>
          <p className="text-xs text-gray-500">{currentStyles.label}</p>
        </div>
      </div>
      
      <div className="text-right">
        <div className="flex items-center gap-1 justify-end text-gray-600">
          <Calendar className="w-4 h-4" />
          <span className="text-xs font-semibold">
            {diffDays > 0 ? `${diffDays} días restantes` : 'Expiró hoy'}
          </span>
        </div>
        <p className="text-[10px] text-gray-400">Vence: {expiryDate.toLocaleDateString()}</p>
      </div>
    </div>
  );
};

export default SubscriptionStatus;
