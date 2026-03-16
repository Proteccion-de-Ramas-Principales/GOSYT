import React, { useEffect, useState } from 'react';
import { useServices } from '@/hooks/useServices';
import { FiCheck, FiArrowRight } from 'react-icons/fi';

const UpgradePlanPage: React.FC = () => {
    const { fetchPlans, checkoutPlan } = useServices();
    const [plans, setPlans] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadPlans = async () => {
            const data = await fetchPlans();
            if (data) setPlans(data.filter((p: any) => p.name !== 'demo')); // No mostramos demo aquí
            setLoading(false);
        };
        loadPlans();
    }, []);

    const handleSelectPlan = (plan: any) => {
        checkoutPlan(plan);
    };

    if (loading) return <div className="p-6 text-center text-white">Cargando planes...</div>;

    return (
        <div className="p-6 space-y-12 bg-slate-900 min-h-screen text-white">
            <header className="text-center max-w-3xl mx-auto space-y-4">
                <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-500 bg-clip-text text-transparent">
                    Escala tu Negocio
                </h1>
                <p className="text-lg text-slate-400">
                    Elige el plan que mejor se adapte a tu empresa. Potencia tu gestión con IA y herramientas avanzadas.
                </p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto">
                {plans.map((plan) => (
                    <div 
                        key={plan.id}
                        className={`relative group bg-slate-800 rounded-3xl p-8 border ${
                            plan.name === 'pro' ? 'border-blue-500 shadow-blue-500/20 shadow-2xl scale-105' : 'border-slate-700'
                        } hover:border-indigo-500 transition-all duration-300`}
                    >
                        {plan.name === 'pro' && (
                            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-blue-600 text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest shadow-lg">
                                Recomendado
                            </div>
                        )}

                        <div className="space-y-6">
                            <h3 className="text-2xl font-bold uppercase tracking-tight text-slate-100">{plan.name}</h3>
                            <div className="flex items-baseline gap-1">
                                <span className="text-4xl font-black text-white">${plan.priceMonthly}</span>
                                <span className="text-slate-400 font-medium">/mes</span>
                            </div>
                            <p className="text-slate-400 text-sm leading-relaxed min-h-[60px]">
                                {plan.description || 'Impulsa tu productividad con todas las herramientas necesarias.'}
                            </p>

                            <ul className="space-y-4 py-6 border-t border-slate-700/50">
                                <li className="flex items-center gap-3 text-slate-300">
                                    <FiCheck className="text-green-500 flex-shrink-0" />
                                    <span>{plan.maxUsers || 'Ilimitados'} Usuarios Máximos</span>
                                </li>
                                <li className="flex items-center gap-3 text-slate-300">
                                    <FiCheck className="text-green-500 flex-shrink-0" />
                                    <span>Soporte {plan.name === 'enterprise' ? 'Prioritario' : 'Estándar'}</span>
                                </li>
                                <li className="flex items-center gap-3 text-slate-300 text-opacity-70 italic text-sm">
                                    * Incluye todas las funciones de IA
                                </li>
                            </ul>

                            <button 
                                onClick={() => handleSelectPlan(plan)}
                                className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 group/btn transition-all duration-300 ${
                                    plan.name === 'pro' 
                                    ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg' 
                                    : 'bg-slate-700 hover:bg-slate-600 text-slate-100'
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
                <p className="text-slate-500 text-sm">
                    Todos los pagos están procesados de forma segura mediante <span className="text-white font-bold tracking-wider">STRIPE</span>.
                </p>
                <div className="flex justify-center gap-4 opacity-50 grayscale hover:grayscale-0 transition-all">
                    {/* Placeholder para logos de tarjetas */}
                    <div className="w-10 h-6 bg-slate-700 rounded" />
                    <div className="w-10 h-6 bg-slate-700 rounded" />
                    <div className="w-10 h-6 bg-slate-700 rounded" />
                </div>
            </footer>
        </div>
    );
};

export default UpgradePlanPage;
