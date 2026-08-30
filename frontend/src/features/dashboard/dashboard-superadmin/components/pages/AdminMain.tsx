import ViewData from "../MetricCard";
import PanelAdmin from "../PanelAdmin";

export default function AdminMain() {
  return (
    <div className="flex flex-col gap-5  lg:ml-58 max-lg:mx-2   min-h-screen bg-linear-to-br from-background to-muted relative overflow-hidden">
      <div className="grid max-lg:grid-cols-4 mt-4 lg:grid-cols-4 gap-2 max-md:grid-cols-2 max-h-60">
        <ViewData value={58} label="Empresas Demo Activas" />
        <ViewData value={58} label="Empresas Subscritas" />
        <ViewData value={58} label="Solicitudes Pendientes" />
        <ViewData value={58} label="Solicitudes Aprobadas" />
      </div>

      <PanelAdmin />
    </div>
  );
}
