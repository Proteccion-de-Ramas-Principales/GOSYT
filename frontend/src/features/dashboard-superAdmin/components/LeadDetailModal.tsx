import { motion } from "framer-motion";
import { X } from "lucide-react";
import type { DemoRequestItem } from "./DemoRequest";

export interface LeadDetail extends DemoRequestItem {
    createdAt?: string;
    updatedAt?: string;
    verificationCode?: string;
    browser?: string;
    os?: string;
}

interface LeadDetailModalProps {
    lead: LeadDetail | null;
    isOpen: boolean;
    onClose: () => void;
    onApprove: (lead: LeadDetail) => void;
    onReject: (lead: LeadDetail) => void;
    onDelete: (lead: LeadDetail) => void;
    isLoading?: boolean;
}

const statusBadgeClass: Record<DemoRequestItem["status"], string> = {
    Pendiente: "bg-brand-pending text-white",
    Aprobado: "bg-success text-white",
    Rechazado: "bg-brand-error text-white",
};

function formatRequestDate(raw?: string): string {
    if (!raw) return "Fecha no disponible";
    const date = new Date(raw);
    if (Number.isNaN(date.getTime())) return "Fecha no disponible";
    return date.toLocaleDateString("es-CO", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

export default function LeadDetailModal({
    lead,
    isOpen,
    onClose,
    onApprove,
    onReject,
    onDelete,
    isLoading = false,
}: LeadDetailModalProps) {
    if (!isOpen || !lead) return null;

    const initial = (lead.name?.trim()?.charAt(0) ?? "?").toUpperCase();
    const phone = [lead.codeCountry, lead.phoneNumber].filter(Boolean).join(" ");

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="relative w-full max-w-md bg-brand-card border border-gray-100 rounded-2xl shadow-2xl p-6"
            >
                <button
                    onClick={onClose}
                    aria-label="Cerrar detalle"
                    className="absolute top-4 right-4 rounded-full p-2 bg-dark text-gray-200 cursor-pointer hover:text-white transition-colors"
                >
                    <X className="size-5" />
                </button>

                {/* Header */}
                <div className="flex items-center gap-3 mb-2 pr-10">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand text-white text-xl font-bold">
                        {initial}
                    </div>
                    <div className="min-w-0">
                        <h2 className="text-lg font-bold text-brand-text truncate">
                            {lead.company || "Sin empresa"}
                        </h2>
                        <p className="text-sm text-brand-text-muted truncate">{lead.name}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 mb-4">
                    <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${statusBadgeClass[lead.status]}`}
                    >
                        {lead.status}
                    </span>
                    <span className="text-xs text-brand-text-muted">
                        Solicitado: {formatRequestDate(lead.createdAt)}
                    </span>
                </div>

                {/* Grid info */}
                <div className="bg-brand-card border border-gray-100 shadow-sm rounded-2xl p-4 grid grid-cols-1 gap-3 text-sm">
                    <div>
                        <p className="text-brand-text-muted font-medium">Nombre</p>
                        <p className="text-brand-text font-semibold">{lead.name}</p>
                    </div>
                    <div>
                        <p className="text-brand-text-muted font-medium">Email</p>
                        <p className="text-brand-text font-semibold break-all">{lead.email}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <p className="text-brand-text-muted font-medium">Teléfono</p>
                            <p className="text-brand-text font-semibold">{phone || "—"}</p>
                        </div>
                        <div>
                            <p className="text-brand-text-muted font-medium">Registrado</p>
                            <p className="text-brand-text font-semibold">
                                {lead.isRegistered ? "Sí" : "No"}
                            </p>
                        </div>
                    </div>
                    <div>
                        <p className="text-brand-text-muted font-medium">Empresa</p>
                        <p className="text-brand-text font-semibold">{lead.company || "—"}</p>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex gap-3 mt-5">
                    {lead.status !== "Rechazado" && lead.status !== "Aprobado" && (
                        <>
                            <button
                                onClick={() => onApprove(lead)}
                                disabled={isLoading}
                                className="flex-1 rounded-full bg-brand py-2 px-4 text-white text-sm font-semibold hover:bg-brand-light hover:shadow-elegant transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoading ? "Aprobando..." : "Aceptar"}
                            </button>
                            <button
                                onClick={() => onReject(lead)}
                                disabled={isLoading}
                                className="flex-1 rounded-full border border-brand-error text-brand-error py-2 px-4 text-sm font-semibold hover:bg-brand-error hover:text-white transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoading ? "Rechazando..." : "Rechazar"}
                            </button>
                        </>
                    )}
                    {lead.status === "Rechazado" || lead.status === "Aprobado" && (
                        <button
                            onClick={() => onDelete(lead)}
                            disabled={isLoading}
                            className="flex-1 rounded-full bg-brand-error py-2 px-4 text-white text-sm font-semibold hover:opacity-90 transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? "Eliminando..." : "Eliminar"}
                        </button>
                    )}
                </div>
            </motion.div>
        </div>
    );
}
