import React from 'react';
import { Link } from 'react-router-dom';
import { XCircle } from 'lucide-react';

const PaymentCancel: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-light p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 text-center animate-fade-in">
        <div className="flex justify-center mb-6">
          <XCircle className="text-red-500 w-20 h-20" />
        </div>
        <h1 className="text-3xl font-bold text-gray-800 mb-4">Pago Cancelado</h1>
        <p className="text-gray-600 mb-8">
          El proceso de pago ha sido cancelado. No se ha realizado ningún cargo a tu cuenta. Si tuviste algún problema, puedes intentarlo de nuevo o contactar a soporte.
        </p>
        <div className="flex flex-col gap-3">
          <Link
            to="/dashboard"
            className="inline-block w-full py-4 bg-gray-200 text-gray-800 font-bold rounded-2xl hover:bg-gray-300 transition-all"
          >
            Volver al Dashboard
          </Link>
          <Link
            to="/dashboard/billing"
            className="inline-block w-full py-4 bg-brand-primary text-white font-bold rounded-2xl hover:bg-brand-accent transition-all transform hover:scale-105"
          >
            Reintentar Pago
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PaymentCancel;
