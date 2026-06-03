import React, { useEffect, useState } from 'react';
import { useStripe } from '@/features/subscriptions/hooks/useStripe';
import { FiCheck, FiArrowRight } from 'react-icons/fi';

import VisaIcon from '@/assets/visa.svg';
import MastercardIcon from '@/assets/mastercard.svg';
import AmericanExpressIcon from '@/assets/americanexpress.svg';


const UpgradePlanPage: React.FC = () => {
    const {fetchPlans, createCheckoutSessionPlan } = useStripe();
    const [plans, setPlans] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadPlans = async () => {
            const data = await fetchPlans();
            if (data) setPlans(data.filter((p: any) => p.name !== 'demo')); // No mostramos demo aquí
            setLoading(false);
            console.log("planes", data);
        };
        loadPlans();
    }, []);

    const handleSelectPlan = (plan: any) => {
        createCheckoutSessionPlan(plan);
    };

    if (loading) return <div className="p-6 text-center text-white">Cargando planes...</div>;

    return (
        <div className="p-6 lg:ml-64  space-y-12 bg-brand-bg min-h-screen text-brand-text">
            <header className="text-center max-w-3xl mx-auto space-y-4">
                <h1 className="text-4xl mb-2 md:text-5xl font-black bg-gradient-to-r from-brand-light via-brand-accent to-brand-secondary bg-clip-text p-5 text-transparent">
                    Escala tu Negocio
                </h1>
                <p className="text-lg text-brand-text-muted">
                    Elige el plan que mejor se adapte a tu empresa. Potencia tu gestión con IA y herramientas avanzadas.
                </p>
            </header>

            <div className=" bg-brand-card px-5 py-10 rounded-3xl shadow-2xl grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto">
                {plans.map((plan) => (
                    <div 
                        key={plan.id}
                        className={`relative group bg-brand rounded-3xl p-8 border ${
                            plan.name === 'pro' ? 'border-brand-light shadow-blue-500/20 shadow-2xl scale-105 hover:scale-110' : 'border-slate-700'
                        } hover:scale-105 transition-all `}
                    >
                        {plan.name === 'pro' && (
                            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-brand-light text-brand-surface px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest shadow-lg">
                                Recomendado
                            </div>
                        )}

                        <div className="space-y-6">
                            <h3 className="text-2xl font-bold uppercase tracking-tight text-slate-100">  
                                {plan.name}
                            </h3>
                            <div className="flex items-baseline gap-1">
                                <span className="text-4xl font-black text-white">${plan.priceMonthly}</span>
                                <span className="text-white font-medium">/mes</span>
                            </div>
                            <p className="text-white font-medium px-4 py-1 rounded-full bg-brand-secondary text-sm leading-relaxed">
                                {plan.description || 'Impulsa tu productividad con todas las herramientas necesarias.'}
                            </p>

                            <ul className="space-y-4 py-6 border-t border-slate-100">
                                <li className="flex items-center gap-3 text-brand-surface">
                                    <FiCheck className="text-brand-accent flex-shrink-0" />
                                    <span>{plan.maxUsers || 'Ilimitados'} Usuarios Máximos</span>
                                </li>
                                <li className="flex items-center gap-3 text-brand-surface">
                                    <FiCheck className="text-brand-accent flex-shrink-0" />
                                    <span>Soporte {plan.name === 'enterprise' ? 'Prioritario' : 'Estándar'}</span>
                                </li>
                                <li className="flex items-center gap-3 text-slate-100 text-opacity-70 italic text-sm">
                                    * Incluye todas las funciones de IA
                                </li>
                            </ul>

                            <button 
                                onClick={() => handleSelectPlan(plan)}
                                className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 group/btn transition-all duration-300 ${
                                    plan.name === 'pro' 
                                    ? 'bg-brand hover:bg-brand-light/40 cursor-pointer text-brand-surface border-2' 
                                    : 'bg-brand-light hover:bg-brand-accent cursor-pointer text-slate-100'
                                }`}
                            >
                                Seleccionar Plan
                                <FiArrowRight className="group-hover/btn:translate-x-1 transition-transform" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <footer className="text-center max-w-2xl mx-auto py-10 space-y-4">
                <p className="text-brand-text-muted text-sm">
                    Todos los pagos están procesados de forma segura mediante <span className="text-brand-secondary font-bold tracking-wider">STRIPE</span>.
                </p>
                <div className="flex justify-center gap-4 opacity-50 grayscale hover:grayscale-0 transition-all">
                   <img src={VisaIcon} alt='Visa' className="w-20 h-20" />
                   <img src={MastercardIcon} alt='Mastercard'  className="w-20 h-20" />
                   <img src={AmericanExpressIcon} alt='AmericaExpress' className="w-20 h-20" />
                </div>
            </footer>
        </div>
    );
};

export default UpgradePlanPage;
