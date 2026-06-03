import { useState } from "react";
// Componentes
import { MainForm } from "@/features/profile/components/MainForm"
import Button from "@/components/common/Button";
import ContainerCard from "@/features/employees/components/ContainerCard";
import FilteredSearch from "@/components/common/FilteredSearch";
// Iconos
import { BsCaretDownFill,  BsCaretUpFill } from "react-icons/bs";
// Context
import { useAuth } from "@/contexts/AuthContexts";



export default function ViewEmployees() {
    useAuth(); // employees unused here

    // Estado para mostrar la lista de empleados
    const [showEmployeeList, setShowEmployeeList] = useState<boolean>(false);

    // Estado para saber si se esta editando un empledo:
    const [editingEmployeeId, setEditingEmployeeId] = useState<number | null>(null);
    // Estado para saber si se esta creando un empleado:
    const [creatingEmployee, setCreatingEmployee] = useState<boolean>(false);

    // Funcion toggle para mostrar/ocultar lista de empleados
    const toggleEmployeeList = () => {
        setShowEmployeeList(!showEmployeeList);
        
    }

    // funcion para cerrar el modal de editar y enviarlo al hijo MainForm
    const closedModal = () => {
        setEditingEmployeeId(null);
        setCreatingEmployee(false);
    }
    // Funcion toggle para mostrar/ocultar el modal de crear empleados
    const toggleCreatingEmployee = () => {
        setCreatingEmployee(!creatingEmployee);
    }

    return (
        <>
            {/* Controles principales */}
            <section className=" w-full p-4 md:p-6 lg:ml-[220px] lg:w-[calc(100%-220px)]">
                {/* Container principal */}
                <div className="flex flex-col gap-4 sm:gap-6">
                    {/* Barra de búsqueda por nombre, cargo, area, etc */}
                    <FilteredSearch/>
                    {/* Botones de mostrar/ocultar y crear empleados */}
                    <div className="flex lg:flex-row max-[630px]:flex-col gap-3">
                        <Button
                            className={'flex sm:flex-none sm:min-w-[200px] px-6 py-3 bg-brand-light text-brand-text-muted font-medium rounded-xl cursor-pointer hover:bg-brand-accent active:scale-95 transition-all shadow-lg hover:shadow-xl'} 
                            onClick={toggleEmployeeList}
                        >
                            {showEmployeeList ? "Ocultar Empleados" : "Mostrar Empleados"}
                            <span className="ml-2 mt-1 text-lg">{showEmployeeList ? <BsCaretUpFill/> : <BsCaretDownFill/>}</span>
                        </Button> 
                        <Button
                            onClick={toggleCreatingEmployee}
                            className="flex-1 sm:flex-none sm:min-w-[200px] px-6 py-3 bg-brand-light text-brand-text-muted font-medium rounded-xl cursor-pointer hover:bg-brand-accent active:scale-95 transition-all shadow-lg hover:shadow-xl"
                        >
                            {creatingEmployee ? "Cancelar" : "Crear Empleado"}

                        </Button>
                    </div>
                </div>
            </section>
            {/* Section para la lista de Empleados */}
            <section 
                className="w-full max-w-7xl mx-auto p-4 md:p-6  lg:ml-[220px] lg:w-[calc(100%-220px)]"
                style={{display: showEmployeeList ? 'block' : 'none'}}
            >
                <ContainerCard 
                showEmployeeList={showEmployeeList}
                
                /> 
          
            </section>

            {/* Modal Crear Empleado */}
            {creatingEmployee && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
                    <div className="relative w-full max-w-4xl">
                        <button
                            onClick={toggleCreatingEmployee}
                            className="absolute -top-12 right-0 sm:-top-14 sm:-right-2 w-12 h-12 bg-red-500 text-white font-bold rounded-xl cursor-pointer hover:bg-red-600 active:scale-95 transition-all flex items-center justify-center shadow-lg"
                        >
                            ✕
                        </button>
                        <MainForm
                            mode="create"
                            onCloseModal={toggleCreatingEmployee}
                            className="w-full grid bg-white shadow-2xl p-4 sm:p-6 rounded-2xl grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 max-h-[85vh] overflow-y-auto"
                        />
                    </div>
                </div>
            )}

            {/* Modal Editar Empleado */}
            {editingEmployeeId && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
                    <div className="relative w-full max-w-4xl">
                        <button
                            onClick={() => setEditingEmployeeId(null)}
                            className="absolute -top-12 right-0 sm:-top-14 sm:-right-2 w-12 h-12 bg-red-500 text-white font-bold rounded-xl cursor-pointer hover:bg-red-600 active:scale-95 transition-all flex items-center justify-center shadow-lg"
                        >
                            ✕
                        </button>
                        <MainForm
                            mode="edit"
                            employeeId={editingEmployeeId}
                            onCloseModal={closedModal}
                            className="w-full grid bg-white shadow-2xl p-4 sm:p-6 rounded-2xl grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 max-h-[85vh] overflow-y-auto"
                        />
                    </div>
                </div>
            )}
        </>
    )
}
