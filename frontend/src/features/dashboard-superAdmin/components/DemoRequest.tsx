import { useState } from "react";
import { motion } from "framer-motion";
import { Check, ChevronRight, Inbox, Trash2 } from "lucide-react";
import Button from "./ButtonStatus";

export interface DemoRequestItem {
    id?: string | number;
    _id?: string;
    name: string;
    company?: string;
    email: string;
    phoneNumber?: string;
    codeCountry?: string;
    status: "Pendiente" | "Aprobado" | "Rechazado";
    isRegistered?: boolean;
    createdAt?: string;
}

interface PropsDemoRequest {
    dataDemo: DemoRequestItem[];
    onViewDetail: (lead: DemoRequestItem) => void;
    onDelete: (lead: DemoRequestItem) => void;
    onApprove: (lead: DemoRequestItem) => void;

}
type Filter = DemoRequestItem["status"];

const statusBadgeClass: Record<Filter, string> = {
    Pendiente: "bg-brand-pending text-white",
    Aprobado: "bg-success text-white",
    Rechazado: "bg-brand-error text-white",
};

function formatShortDate(raw?: string): string {
    if (!raw) return "Sin fecha";
    const date = new Date(raw);
    if (Number.isNaN(date.getTime())) return "Sin fecha";
    return date.toLocaleDateString("es-CO", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

export default function DemoRequest({ dataDemo = [], onViewDetail, onDelete, onApprove }: PropsDemoRequest) {
    const [filtro, setFiltro] = useState<Filter>("Pendiente");

    const counts: Record<Filter, number> = {
        Pendiente: dataDemo.filter((d) => d.status === "Pendiente").length,
        Aprobado: dataDemo.filter((d) => d.status === "Aprobado").length,
        Rechazado: dataDemo.filter((d) => d.status === "Rechazado").length,
    };

    const filtered = dataDemo.filter((data) => data.status === filtro);

    return (
        <section className="bg-brand-card border border-gray-100 rounded-2xl shadow-sm">
            <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-lg font-bold text-brand-text">Solicitudes Demo</h2>
                    <p className="text-sm text-brand-text-muted">
                        {dataDemo.length} solicitudes en total
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Button
                        label="Pendientes"
                        count={counts.Pendiente}
                        active={filtro === "Pendiente"}
                        onClick={() => setFiltro("Pendiente")}
                    />
                    <Button
                        label="Aprobadas"
                        count={counts.Aprobado}
                        active={filtro === "Aprobado"}
                        onClick={() => setFiltro("Aprobado")}
                    />
                    <Button
                        label="Rechazadas"
                        count={counts.Rechazado}
                        active={filtro === "Rechazado"}
                        onClick={() => setFiltro("Rechazado")}
                    />
                </div>
            </div>

            <div className="flex flex-col gap-2 p-4">
                {filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-gray-200 py-10 text-center">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
                            <Inbox className="size-5" />
                        </div>
                        <p className="font-semibold text-brand-text">No hay solicitudes en {filtro}</p>
                        <p className="text-sm text-brand-text-muted">
                            Cuando lleguen nuevas solicitudes aparecerán aquí.
                        </p>
                    </div>
                ) : (
                    filtered.map((data, index) => {
                        const initial = (data.name?.trim()?.charAt(0) ?? "?").toUpperCase();
                        return (
                            <motion.div
                                key={data.id ?? data.email}
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.2, delay: Math.min(index * 0.03, 0.3) }}
                                className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-sm hover:shadow-elegant transition-all duration-300"
                            >
                                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand/10 text-sm font-bold text-brand">
                                    {initial}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-bold text-brand-text">
                                        {data.company || "Sin empresa"}
                                    </p>
                                    <p className="truncate text-xs text-brand-text-muted">
                                        {data.name} - {data.email}
                                    </p>
                                </div>
                                <div className="hidden shrink-0 flex-col items-end gap-1 sm:flex">
                                    <span
                                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusBadgeClass[data.status]}`}
                                    >
                                        {data.status}
                                    </span>
                                    <span className="text-xs text-brand-text-muted">
                                        {formatShortDate(data.createdAt)}
                                    </span>
                                </div>
                                <div className="flex shrink-0 items-center gap-2">
                                    {data.status === "Pendiente" && (
                                        <button
                                            onClick={() => onApprove(data)}
                                            aria-label="Aprobar lead pendiente"
                                            title="Aprobar"
                                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-success/40 px-3 py-1.5 text-xs font-semibold text-success transition-all duration-300 hover:bg-success hover:text-white"
                                        >
                                            <Check className="size-4" />
                                            Aprobar
                                        </button>
                                    )}
                                    {data.status === "Rechazado" && (
                                        <button
                                            onClick={() => onDelete(data)}
                                            aria-label="Eliminar lead rechazado"
                                            title="Eliminar"
                                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-brand-error/40 px-3 py-1.5 text-xs font-semibold text-brand-error transition-all duration-300 hover:bg-brand-error hover:text-white"
                                        >
                                            <Trash2 className="size-4" />
                                            Eliminar
                                        </button>
                                    )}
                                    <button
                                        onClick={() => onViewDetail(data)}
                                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-gray-200 px-3 py-1.5 text-xs font-semibold text-brand-text transition-all duration-300 hover:border-brand hover:text-brand"
                                    >
                                        Ver detalle
                                        <ChevronRight className="size-4" />
                                    </button>
                                </div>
                            </motion.div>
                        );
                    })
                )}
            </div>
        </section>
    );
}    
