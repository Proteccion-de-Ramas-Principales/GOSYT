
import { Link } from 'react-router-dom';
import { XCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContexts'
//import WorkOrderCard from '@/features/dashboard/components/WorkOrderCard'
import WorkOrdersList from '@/features/work-orders/components/WorkOrderList'


export default function HomeDashboard() {

  const { subscription } = useAuth();
  return (
    <>
      { subscription?.plan.name === 'demo' || subscription?.plan.name === 'pro' ||   subscription?.plan.name === 'basic' || subscription?.plan.name === 'enterprise' ? (

            <WorkOrdersList />
  
        ) : 
        (
          <div className="min-h-screen flex items-center justify-center bg-brand-bg p-4">
            <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 text-center animate-fade-in">
              <div className="flex justify-center mb-6">
                <XCircle className="text-red-500 w-20 h-20" />
              </div>
              <h1 className="text-3xl font-bold text-gray-800 mb-4">Suscripcion expirada</h1>
              <p className="text-gray-600 mb-8">
                Tu suscripción ha sido expirada. para continuar utilizando los servicios de Gosyt debes actualizar tu plan de Subscripciones o comprar una ampliacion de Demo. 
              </p>
              <div className="flex flex-col gap-3">
                <Link
                  to="/dashboard/upgrade"
                  className="inline-block w-full py-4 bg-brand text-white font-bold rounded-2xl hover:bg-brand-accent transition-all transform hover:scale-105"
                >
                  Ver planes de Subscripciones
                </Link>  
              </div>
            </div>
          </div>
        )
      };
    </>
)}

