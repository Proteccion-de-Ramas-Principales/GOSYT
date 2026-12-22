import MetricCard from "../components/MetricCard";
import DemoRequest from "../components/DemoRequest";
import LeadDetailModal, { LeadDetail } from "../components/LeadDetailModal";
import CompaniesSection from "../components/CompaniesSection";
import CompaniesMetricsGrid from "../components/CompaniesMetricsGrid";
import CompanyDetailModal from "../components/CompanyDetailModal";
import FeedbackSection from "../components/FeedbackSection";
import { useEffect, useMemo, useState } from "react";
import { Building2, CheckCircle2, Clock, RefreshCw, Users } from "lucide-react";
import { showErrorToast } from "@/services/alert";
import Swal from "sweetalert2";
import type { LeadItems } from "../types/lead.types";
import { useGetLeadsQuery } from "../hooks/TanStack-Query/useGetLeads-Query";
import { useApproveLeadMutation } from "../hooks/TanStack-Query/useApproveLeadMutation";
import { useRejectLeadMutation } from "../hooks/TanStack-Query/useRejectLeadMutation";
import { useDeleteLeadMutation } from "../hooks/TanStack-Query/useDeleteLeadMutation";
import { useRequestLeadCorrectionMutation } from "../hooks/TanStack-Query/useRequestLeadCorrectionMutation";
import { useSocketLeads } from "../hooks/TanStack-Query/useSocketLead";

export default function AdminMainPage() {
    // Escucha eventos del socket para actualizar la lista en tiempo real
    useSocketLeads();

    const [activeSection, setActiveSection] = useState<"leads" | "companies" | "feedback">("leads");
    const [selectedLead, setSelectedLead] = useState<LeadDetail | null>(null);
    const [isDetailOpen, setIsDetailOpen] = useState<boolean>(false);
    const [selectedCompanyId, setSelectedCompanyId] = useState<number | null>(null);

    // Fuente única de datos: la query. Nada de useState/useEffect para el fetch.
    const {
        data: leads = [],
        isPending,
        isFetching,
        isError,
        error,
        refetch,
    } = useGetLeadsQuery();

    const rejectMutation = useRejectLeadMutation();
    const deleteMutation = useDeleteLeadMutation();
    const approveMutation = useApproveLeadMutation();
    const requestCorrectionMutation = useRequestLeadCorrectionMutation();
    const isActionLoading =
        rejectMutation.isPending ||
        deleteMutation.isPending ||
        approveMutation.isPending ||
        requestCorrectionMutation.isPending;

    // El error de la query se muestra una vez como toast (la query reintenta sola 1 vez).
    useEffect(() => {
        if (isError) {
            showErrorToast("Error", error instanceof Error ? error.message : "Error al cargar clientes");
        }
    }, [isError, error]);

    const metrics = useMemo(() => {
        const pending = leads.filter((l) => l.status === "Pendiente").length;
        const approved = leads.filter((l) => l.status === "Aprobado").length;
        const rejected = leads.filter((l) => l.status === "Rechazado").length;
        return { total: leads.length, pending, approved, rejected };
    }, [leads]);

    const handleViewDetail = (lead: LeadItems) => {
        setSelectedLead(lead);
        setIsDetailOpen(true);
    };

    const handleCloseDetail = () => {
        setIsDetailOpen(false);
        setSelectedLead(null);
    };

    const handleApprove = async (lead: LeadDetail) => {
        // La mutation muestra el toast e invalida el caché; aquí solo cerramos.
        await approveMutation.mutateAsync({ email: lead.email });
        handleCloseDetail();
    };

    const handleReject = async (lead: LeadDetail) => {
        const { value: reason, isDismissed } = await Swal.fire({
            title: "Rechazar solicitud",
            text: `Motivo del rechazo para ${lead.company || lead.email}`,
            input: "textarea",
            inputPlaceholder: "Escribe el motivo del rechazo...",
            inputValidator: (value) => {
                if (!value?.trim()) return "El motivo es obligatorio";
                return undefined;
            },
            showCancelButton: true,
            confirmButtonText: "Rechazar",
            cancelButtonText: "Cancelar",
        });

        if (isDismissed || !reason?.trim()) return;

        // El toast de éxito/error y la invalidación del caché viven en la mutation.
        await rejectMutation.mutateAsync({ email: lead.email, reason: reason.trim() });
        handleCloseDetail();
    };

    const handleRequestCorrection = async (lead: LeadDetail) => {
        const { value: comment, isDismissed } = await Swal.fire({
            title: "Solicitar corrección",
            text: `Indica qué debe corregir o adjuntar ${lead.company || lead.email}`,
            input: "textarea",
            inputPlaceholder: "Ej: El teléfono está incompleto o necesitamos adjuntar RUT / cámara de comercio...",
            inputValidator: (value) => {
                if (!value?.trim()) return "Debes escribir qué necesita corregir el cliente";
                return undefined;
            },
            showCancelButton: true,
            confirmButtonText: "Enviar solicitud",
            cancelButtonText: "Cancelar",
        });

        if (isDismissed || !comment?.trim()) return;

        const result = await requestCorrectionMutation.mutateAsync({
            email: lead.email,
            comment: comment.trim(),
        });

        handleCloseDetail();

        if (result.whatsappUrl) {
            const waConfirm = await Swal.fire({
                icon: "success",
                title: "Corrección solicitada",
                text: "Ya enviamos el correo al cliente. ¿Deseas enviarle también el recordatorio por WhatsApp?",
                showCancelButton: true,
                confirmButtonText: "Abrir WhatsApp",
                cancelButtonText: "Cerrar",
            });
            if (waConfirm.isConfirmed) {
                window.open(result.whatsappUrl, "_blank", "noopener,noreferrer");
            }
        }
    };

    const handleDelete = async (lead: LeadItems | LeadDetail) => {
        const leadId = lead.id ?? (lead as LeadItems)._id;
        if (!leadId) {
            showErrorToast("Error", "No se encontró el ID del lead.");
            return;
        }

        const confirm = await Swal.fire({
            title: "Eliminar definitivo",
            text: `¿Eliminar a ${lead.company || lead.email}? Esta acción no se puede deshacer.`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Sí, eliminar",
            cancelButtonText: "Cancelar",
        });

        if (!confirm.isConfirmed) return;

        await deleteMutation.mutateAsync(leadId);
        handleCloseDetail();
    };

    const showSkeletons = isPending && leads.length === 0;

    return (
        <div className="min-h-screen bg-background">
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 sm:px-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-brand-text">Panel SuperAdmin</h1>
                        <p className="text-sm text-brand-text-muted">
                            Gestiona las solicitudes demo y las empresas registradas.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="inline-flex rounded-full border border-gray-200 bg-white p-1">
                            <button
                                type="button"
                                onClick={() => setActiveSection("leads")}
                                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                                    activeSection === "leads"
                                        ? "bg-brand text-white shadow-xs"
                                        : "text-brand-text-muted hover:text-brand-text"
                                }`}
                            >
                                Solicitudes (Leads)
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveSection("companies")}
                                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                                    activeSection === "companies"
                                        ? "bg-brand text-white shadow-xs"
                                        : "text-brand-text-muted hover:text-brand-text"
                                }`}
                            >
                                Empresas
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveSection("feedback")}
                                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                                    activeSection === "feedback"
                                        ? "bg-brand text-white shadow-xs"
                                        : "text-brand-text-muted hover:text-brand-text"
                                }`}
                            >
                                Feedback
                            </button>
                        </div>
                        {activeSection === "leads" && (
                            <button
                                onClick={() => refetch()}
                                disabled={isFetching}
                                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-brand-text transition-all duration-300 hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <RefreshCw className={`size-4 ${isFetching ? "animate-spin" : ""}`} />
                                {isFetching ? "Actualizando..." : "Actualizar"}
                            </button>
                        )}
                    </div>
                </div>

                {activeSection === "feedback" ? (
                    <FeedbackSection />
                ) : activeSection === "companies" ? (
                    <>
                        <CompaniesMetricsGrid />
                        <CompaniesSection onSelectCompany={(id) => setSelectedCompanyId(id)} />
                        <CompanyDetailModal
                            companyId={selectedCompanyId}
                            isOpen={selectedCompanyId !== null}
                            onClose={() => setSelectedCompanyId(null)}
                        />
                    </>
                ) : (
                    <>
                        {isError && !isPending && (
                            <div className="rounded-2xl border border-brand-error/30 bg-brand-error/5 p-4 text-sm font-semibold text-brand-error">
                                No se pudieron cargar los leads: {error instanceof Error ? error.message : "error desconocido"}
                            </div>
                        )}

                        {showSkeletons ? (
                            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                {[0, 1, 2, 3].map((key) => (
                                    <div
                                        key={key}
                                        className="animate-pulse rounded-2xl border border-gray-100 bg-white p-5"
                                    >
                                        <div className="h-11 w-11 rounded-xl bg-gray-100" />
                                        <div className="mt-4 h-6 w-16 rounded bg-gray-100" />
                                        <div className="mt-2 h-4 w-32 rounded bg-gray-100" />
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                <MetricCard
                                    value={metrics.total}
                                    label="Solicitudes totales"
                                    sub="Todos los leads registrados"
                                    icon={Users}
                                    tone="brand"
                                />
                                <MetricCard
                                    value={metrics.pending}
                                    label="Solicitudes pendientes"
                                    sub="Requieren revisión"
                                    icon={Clock}
                                    tone="pending"
                                />
                                <MetricCard
                                    value={metrics.approved}
                                    label="Solicitudes aprobadas"
                                    sub="Demos activadas"
                                    icon={CheckCircle2}
                                    tone="success"
                                />
                                <MetricCard
                                    value={metrics.rejected}
                                    label="Solicitudes rechazadas"
                                    sub="Descartadas o spam"
                                    icon={Building2}
                                    tone="error"
                                />
                            </div>
                        )}

                        <DemoRequest dataDemo={leads} onViewDetail={handleViewDetail} onDelete={handleDelete} onApprove={handleApprove} />

                        <LeadDetailModal
                            lead={selectedLead}
                            isOpen={isDetailOpen}
                            onClose={handleCloseDetail}
                            onApprove={handleApprove}
                            onReject={handleReject}
                            onDelete={handleDelete}
                            onRequestCorrection={handleRequestCorrection}
                            isLoading={isActionLoading}
                        />
                    </>
                )}
            </div>
        </div>
    );
}
