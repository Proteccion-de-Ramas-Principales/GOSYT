
import EmployeeCard from "@/components/employees/EmployeeCard";





export default function UploadEmployees() {
   
    return (
        <>
            {/* Header Section - Controles principales  className="  w-full min-h-screen p-4 md:p-6 lg:ml-[220px] lg:w-[calc(100%-220px)] */}
            <section className="w-full min-h-screen p-4 md:p-6 lg:ml-[220px] lg:w-[calc(100%-220px)]">
                {/* Container principal con diseño responsivo */}
                <div className="flex flex-col gap-4 sm:gap-6">

                {/* Botones de acción */}
                    <div className="flex flex-col sm:flex-row gap-3 w-full">
                        <div className=" bg-brand-card backdrop-blur-sm p-4 rounded-2xl flex flex-col gap-3">
                            <div>
                                <p>¡Si no tienes personal registrado, puedes descargar la plantilla para subirlo!</p><br />
                                <p>si ya tienes personal registrado, puedes descargar la plantilla para actualizarlo</p>
                            </div>
                            <button
                                className="flex-1 sm:flex-none sm:min-w-[200px] px-6 py-3 bg-brand-light text-brand-text-muted font-bold rounded-xl cursor-pointer hover:bg-brand-accent active:scale-95 transition-all shadow-lg hover:shadow-xl"
                            >
                                Descargar plantilla
                            </button>
                            <button
                                className="flex-1 sm:flex-none sm:min-w-[200px] px-6 py-3 bg-brand-light text-brand-text-muted font-bold rounded-xl cursor-pointer hover:bg-brand-accent active:scale-95 transition-all shadow-lg hover:shadow-xl"
                            >
                                Cargar Empleados
                            </button>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}
