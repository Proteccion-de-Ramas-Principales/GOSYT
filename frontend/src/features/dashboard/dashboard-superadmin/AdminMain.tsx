
import ViewData from "./ViewData";
import PanelAdmin from "./PanelAdmin";

export default function AdminMain() {
  return (
    <div className="bg-amber-600 flex flex-col gap-5  lg:ml-58 max-lg:mx-2   min-h-screen bg-linear-to-br from-background to-muted relative overflow-hidden">
        <div className="grid max-lg:grid-cols-4 mt-4 lg:grid-cols-4 gap-2 max-md:grid-cols-2 max-h-60"> 
          <ViewData number={58} text="Empresas Demo Activas"/>
          <ViewData number={58} text="Empresas Subscritas"/>
          <ViewData number={58} text="Solicitudes Pendientes"/>
          <ViewData number={58} text="Solicitudes Aprobadas"/>
        </div> 
        
        <PanelAdmin />
        
    </div>
  )
}
