
import { Link } from 'react-router-dom';
import { XCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContexts'

import WorkOrdersPage from '@/features/work-orders/pages/WorkOrdersPage';


export default function HomeDashboard() {

  const { subscription } = useAuth();
  return (
    <>
      { subscription?.plan.name === 'demo' || subscription?.plan.name === 'pro' ||   subscription?.plan.name === 'basic' || subscription?.plan.name === 'enterprise' ? (

            <WorkOrdersPage />
  
        ) : 
        (
          <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-background to-muted relative overflow-hidden p-4">
            {/* Elementos decorativos de fondo */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-brand/10 rounded-full blur-3xl" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-brand-2/10 rounded-full blur-3xl" />
            
            <div className="max-w-md w-full glass rounded-3xl p-8 text-center animate-fade-in shadow-elegant relative z-10">
              <div className="flex justify-center mb-6">
                <XCircle className="text-error w-20 h-20 opacity-80" />
              </div>
              <h1 className="text-3xl font-display font-bold text-foreground mb-4">Suscripción Expirada</h1>
              <p className="text-muted-foreground mb-8 text-sm">
                Tu suscripción ha finalizado. Para continuar utilizando los servicios de Gosyt, debes actualizar tu plan o comprar una ampliación de Demo. 
              </p>
              <div className="flex flex-col gap-3">
                <Link
                  to="/dashboard/upgrade"
                  className="inline-block w-full py-4 bg-gradient-brand text-white font-bold rounded-2xl hover:shadow-elegant transition-all transform hover:-translate-y-1"
                >
                  Ver planes de Suscripción
                </Link>  
              </div>
            </div>
          </div>
        )
      };
    </>
)}

