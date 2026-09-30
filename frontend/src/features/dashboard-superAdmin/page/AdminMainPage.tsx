import MetricCard from "../components/MetricCard";
import DemoRequest, { DemoRequestItem } from "../components/DemoRequest";
import LeadDetailModal, { LeadDetail } from "../components/LeadDetailModal";
import { useSuperAdminApi } from "../api/useSuperAdmin.api";
import { useEffect, useMemo, useState } from "react";
import { Building2, CheckCircle2, Clock, RefreshCw, Users } from "lucide-react";
import { showSuccessToast, showErrorToast } from "@/services/alert";

export default function AdminMainPage() {
    const { getAllLeads, loading } = useSuperAdminApi();
    const [leads, setLeads] = useState<DemoRequestItem[]>([]);
    const [selectedLead, setSelectedLead] = useState<LeadDetail | null>(null);
    const [isDetailOpen, setIsDetailOpen] = useState<boolean>(false);
    const [isActionLoading, setIsActionLoading] = useState<boolean>(false);

    const fetchLeads = async () => {
        try {
            const response = await getAllLeads();
            if (response?.success) {
                showSuccessToast(`${response?.message || "Leads Cargados Correctamente"}`);
                const normalized: DemoRequestItem[] = (response?.lead ?? []).map(
                    (item: DemoRequestItem & { created_at?: string }) => ({
                        ...item,
                        createdAt: item.createdAt ?? item.created_at,
                    }),
                );
                setLeads(normalized);
            } else {
                showErrorToast("Error", `${response?.message || "Error al Cargar Clientes"}`);
            }
        } catch (error) {
            console.error("Error de Servidor");
        }
    };

    useEffect(() => {
        fetchLeads();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [getAllLeads]);

    const metrics = useMemo(() => {
        const pending = leads.filter((l) => l.status === "Pendiente").length;
        const approved = leads.filter((l) => l.status === "Aprobado").length;
        const rejected = leads.filter((l) => l.status === "Rechazado").length;
        return { total: leads.length, pending, approved, rejected };
    }, [leads]);

    const handleViewDetail = (lead: DemoRequestItem) => {
        setSelectedLead(lead);
        setIsDetailOpen(true);
    };

    const handleCloseDetail = () => {
        setIsDetailOpen(false);
        setSelectedLead(null);
        setIsActionLoading(false);
    };

    const handleApprove = (lead: LeadDetail) => {
        // TODO: conectar a useSuperAdminApi.approveLead -> PATCH superadmin/leads/:id/approve
        setIsActionLoading(true);
        showSuccessToast(`Lead ${lead.company || lead.email} aprobado (stub)`);
        handleCloseDetail();
    };

    const handleReject = (lead: LeadDetail) => {
        // TODO: conectar a useSuperAdminApi.rejectLead -> PATCH superadmin/leads/:id/reject
        setIsActionLoading(true);
        showSuccessToast(`Lead ${lead.company || lead.email} rechazado (stub)`);
        handleCloseDetail();
    };

    const showSkeletons = loading && leads.length === 0;

    return (
        <div className="min-h-screen bg-background">
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 sm:px-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-brand-text">Panel SuperAdmin</h1>
                        <p className="text-sm text-brand-text-muted">
                            Gestiona las solicitudes demo y el estado de los leads.
                        </p>
                    </div>
                    <button
                        onClick={fetchLeads}
                        disabled={loading}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-brand-text transition-all duration-300 hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
                        {loading ? "Actualizando..." : "Actualizar"}
                    </button>
                </div>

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

                <DemoRequest dataDemo={leads} onViewDetail={handleViewDetail} />

                <LeadDetailModal
                    lead={selectedLead}
                    isOpen={isDetailOpen}
                    onClose={handleCloseDetail}
                    onApprove={handleApprove}
                    onReject={handleReject}
                    isLoading={isActionLoading}
                />
            </div>
        </div>
    );
}
