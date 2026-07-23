import React, { useEffect, useState } from 'react';
import { useStripe } from '@/features/subscriptions/hooks/useStripe';
import { useAuth } from '@/contexts/AuthContexts';

const BillingPanel: React.FC = () => {
    const { fetchPaymentHistory } = useStripe();
    const { company, subscription } = useAuth();
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadHistory = async () => {
            const data = await fetchPaymentHistory();
            if (data) setHistory(data);
            setLoading(false);
        };
        loadHistory();
    }, []);

    if (loading) return <div className="p-6 text-center text-white">Cargando facturación...</div>;

    return (
        <div className="p-6 space-y-8 bg-slate-900 min-h-screen text-white rounded-xl">
            {/* Header / Resumen */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center p-6 bg-slate-800 rounded-2xl border border-slate-700 shadow-xl">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent">
                        Panel de Facturación
                    </h1>
                    <p className="text-slate-400 mt-1">Gestiona tus pagos y suscripción de {company?.companyName}</p>
                </div>
                <div className="mt-4 md:mt-0 px-4 py-2 bg-blue-600/20 border border-blue-500/30 rounded-full text-blue-400 font-medium">
                    Plan Actual: <span className="uppercase font-bold">{subscription?.plan?.name || 'Demo'}</span>
                </div>
            </header>

            {/* Historial de Pagos */}
            <section className="bg-slate-800/50 rounded-2xl border border-slate-700 overflow-hidden shadow-lg">
                <div className="p-6 border-b border-slate-700">
                    <h2 className="text-xl font-semibold">Historial de Transacciones</h2>
                    <p className="text-sm text-slate-500">Listado de tus últimos pagos realizados con Stripe</p>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-800 text-slate-400 text-xs uppercase tracking-wider">
                            <tr>
                                <th className="px-6 py-4">ID Transacción</th>
                                <th className="px-6 py-4">Plan</th>
                                <th className="px-6 py-4">Fecha</th>
                                <th className="px-6 py-4">Monto</th>
                                <th className="px-6 py-4 text-center">Estado</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700/50">
                            {history.length > 0 ? history.map((payment) => (
                                    <tr key={payment.id} className="hover:bg-slate-700/30 transition-colors">
                                        <td className="px-6 py-4 font-mono text-xs text-slate-400">
                                            {payment.stripeSessionId.substring(0, 15)}... 
                                        </td>
                                        <td className="px-6 py-4 font-medium uppercase">{payment.plan?.name}</td>
                                        <td className="px-6 py-4 text-slate-400">{new Date(payment.createdAt).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 font-bold text-green-400">
                                            ${payment.amount} <span className="text-[10px] uppercase">{payment.currency}</span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                                                payment.status === 'completed' ? 'bg-green-500/20 text-green-500' : 'bg-yellow-500/20 text-yellow-500'
                                            }`}>
                                                {payment.status === 'completed' ? 'Pagado' : 'Pendiente'}
                                            </span>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-10 text-center text-slate-500 italic">
                                            No se han encontrado registros de pagos.
                                        </td>
                                    </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Footer Informativo */}
            <footer className="text-center py-6">
                <p className="text-slate-500 text-sm">
                    ¿Tienes dudas con un pago? Contacta a <span className="text-blue-400 cursor-pointer hover:underline">soporte@gosyt.com</span>
                </p>
            </footer>
        </div>
    );
};

export default BillingPanel;
