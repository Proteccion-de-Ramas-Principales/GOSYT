import MetricCard from "../components/MetricCard";
import DemoRequest, { DemoRequestItem } from "../components/DemoRequest";
import { useSuperAdminApi } from "../api/useSuperAdmin.api";
import { useEffect, useState } from "react";
import { showSuccessToast, showErrorToast } from "@/services/alert";

export default function AdminMainPage() {
    const { getAllLeads } = useSuperAdminApi();
    const [leads, setLeads] = useState<DemoRequestItem[]>([]);

    useEffect(() => {
        const fetchLeads = async () => {
            try {
                const response = await getAllLeads();
                if (response?.success) {
                    showSuccessToast(`${response?.message || "Leads Cargados Correctamente"}`);
                    setLeads(response?.lead);

                } else {
                    showErrorToast("Error", `${response?.message || "Error al Cargar Clientes"}`);
                }
            } catch (error) {
                console.error("Error fetching leads: ", error);
            }
        };
        fetchLeads();
    }, [getAllLeads]);

    return (
        <div className="flex flex-col gap-5  lg:ml-58 max-lg:mx-2   min-h-screen bg-linear-to-br from-background to-muted relative overflow-hidden" >
            {/**Metricas generales */}
            < div className="grid max-lg:grid-cols-4 mt-4 lg:grid-cols-4 gap-2 max-md:grid-cols-2 max-h-60" >
                <MetricCard value={58} label="Empresas Demo Activas" />
                <MetricCard value={58} label="Empresas Subscritas" />
                <MetricCard value={58} label="Solicitudes Pendientes" />
                <MetricCard value={58} label="Solicitudes Aprobadas" />
            </div>

            {/**Solictud de Demos */}
            <DemoRequest dataDemo={leads} />
        </div>
    );
}
