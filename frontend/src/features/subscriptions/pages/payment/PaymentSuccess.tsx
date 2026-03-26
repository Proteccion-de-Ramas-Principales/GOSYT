import React, { useEffect} from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContexts';


const PaymentSuccess: React.FC = () => {
  const { refreshProfile } = useAuth();

  useEffect(() => {
    // Esperamos 2s para que el webhook de Stripe tenga tiempo de
    // procesar el pago y actualizar la BD antes de leer los datos.
    const timer = setTimeout(() => {
      refreshProfile();
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-light p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 text-center animate-fade-in">
        <div className="flex justify-center mb-6">
          <CheckCircle className="text-green-500 w-20 h-20" />
        </div>
        <h1 className="text-3xl font-bold text-gray-800 mb-4">¡Pago Exitoso!</h1>
        <p className="text-gray-600 mb-8">
          Gracias por tu suscripción. Tu cuenta ha sido actualizada y ya puedes disfrutar de todas las funciones de GOSYT.
        </p>
        <Link
          to="/dashboard"
          className="inline-block w-full py-4 bg-brand text-white font-bold rounded-2xl hover:bg-brand-accent transition-all transform hover:scale-105 active:scale-95 shadow-lg"
        >
          Ir al Panel de Control
        </Link>
      </div>
    </div>
  );
};

export default PaymentSuccess;
