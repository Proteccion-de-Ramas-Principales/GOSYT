import MetricCard from "../MetricCard";
import DemoRequest from "../DemoRequest";
import { useSuperAdminApi } from "../api/UseSuperAdminApi";
import { useEffect } from "react";
import { sync } from "framer-motion";

export default function AdminMainPage() {
  const { loading, getAllLeads } = useSuperAdminApi();

  useEffect(() =>{
    const leads = getAllLeads();
    console.log("leads: ", leads);
  },[])

  return (
    <div className="flex flex-col gap-5  lg:ml-58 max-lg:mx-2   min-h-screen bg-linear-to-br from-background to-muted relative overflow-hidden">

      {/**Metricas generales */}
      <div className="grid max-lg:grid-cols-4 mt-4 lg:grid-cols-4 gap-2 max-md:grid-cols-2 max-h-60">
        <MetricCard value={58} label="Empresas Demo Activas" />
        <MetricCard value={58} label="Empresas Subscritas" />
        <MetricCard value={58} label="Solicitudes Pendientes" />
        <MetricCard value={58} label="Solicitudes Aprobadas" />
      </div>

      {/**Solictud de Demos */}
      <DemoRequest />

      
    </div>
  );
}
