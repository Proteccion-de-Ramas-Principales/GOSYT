import { MainForm } from "@/components/profile/MainForm"
import { useAuth } from "@/contexts/AuthContexts"
import EmployeeCard from "@/components/employees/EmployeeCard";
import { useEffect, useState } from "react";
import { useServices } from "@/hooks/useServices";
import { Iuser } from "@/types/auth";



export default function EmployeesPage() {
    const { employees } = useAuth();
    const { fetchEmployees, deleteEmployee } = useServices();

    // Estado para mostrar la lista de empleados
    const [showEmployeeList, setShowEmployeeList] = useState<boolean>(false);
    // Estado para saber si ya se hizo el fetch de los empleados
    const [employeesFetched, setEmployeesFetched] = useState<boolean>(false);
    // Estado para saber si se esta editando un empledo:
    const [editingEmployeeId, setEditingEmployeeId] = useState<string | null>(null);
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

    // useEffct escucha para utilizar el hook fetchEmployees para cargarlos empleados
    useEffect(() => {
        if (showEmployeeList && !employeesFetched) {
            fetchEmployees();
            setEmployeesFetched(true);
        }
    }, [showEmployeeList, employees])

    // funcion para editar un empleado
    const handleEditEmployee = (employeeId: string) => {
        // Si el id del empleado que se le dio click es el mismo que el que esta editando, se le da click denuevo para salir del modod editar
        // si No esta editando, se activa y guardamos el id del empleado que se le dio click
        if (editingEmployeeId === employeeId) {
            setEditingEmployeeId(null);
            console.log("salimos de edit");
        } else {
            setEditingEmployeeId(employeeId);
            console.log("entramos a edit");
        }
    };

    // Funcion para elminar un empleado
    const handleDeleteEmployee = async (employeeId: string) => {
        await deleteEmployee(employeeId);
    }

    return (
        <div className="w-full min-h-screen p-4 md:p-6 lg:ml-[220px] lg:w-[calc(100%-220px)]">
            {/* Header Section - Controles principales */}
            <section className="w-full max-w-7xl mx-auto mb-6">
                {/* Container principal con diseño responsivo */}
                <div className="flex flex-col gap-4 sm:gap-6">

                    {/* Barra de búsqueda */}
                    <div className="w-full flex flex-col sm:flex-row items-center gap-3 bg-white/10 backdrop-blur-sm p-4 rounded-2xl">
                        <label htmlFor="buscar" className="text-white font-medium whitespace-nowrap">
                            Buscar empleado:
                        </label>
                        <input
                            id="buscar"
                            type="text"
                            placeholder="Nombre de empleado..."
                            className="w-full sm:flex-1 bg-white p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                        />
                    </div>

                    {/* Botones de acción */}
                    <div className="flex flex-col sm:flex-row gap-3 w-full">
                        <button
                            onClick={toggleEmployeeList}
                            className="flex-1 sm:flex-none sm:min-w-[200px] px-6 py-3 bg-blue-500 text-white font-medium rounded-xl cursor-pointer hover:bg-blue-600 active:scale-95 transition-all shadow-lg hover:shadow-xl"
                        >
                            {showEmployeeList ? "Ocultar Empleados" : "Mostrar Empleados"}
                        </button>
                        <button
                            onClick={toggleCreatingEmployee}
                            className="flex-1 sm:flex-none sm:min-w-[200px] px-6 py-3 bg-green-500 text-white font-medium rounded-xl cursor-pointer hover:bg-green-600 active:scale-95 transition-all shadow-lg hover:shadow-xl"
                        >
                            {creatingEmployee ? "Cancelar" : "Crear Empleado"}
                        </button>
                    </div>
                </div>
            </section>

            {/* Lista de Empleados */}
            <section className="w-full max-w-7xl mx-auto">
                {showEmployeeList && (
                    <div className="overflow-y-auto w-full shadow-2xl bg-gradient-to-br from-gray-900/90 to-gray-800/90 backdrop-blur-sm rounded-2xl p-4 max-h-[600px] border border-white/10">
                        <h2 className="text-white text-xl font-bold mb-4 sticky top-0 bg-gray-900/95 backdrop-blur-sm p-3 rounded-lg -mx-2">
                            Lista de Empleados ({employees?.length || 0})
                        </h2>
                        <ol className="space-y-2">
                            {employees?.map((employee: Iuser) => (
                                <li key={employee._id} className="animate-fadeIn">
                                    <EmployeeCard
                                        id={employee._id}
                                        firstName={employee.firstName}
                                        secondName={employee.secondName}
                                        firstLastName={employee.firstLastName}
                                        secondLastName={employee.secondLastName}
                                        email={employee.email}
                                        role={employee.role}
                                        telefono={employee.telefono}
                                        avatar={employee.avatar}
                                        isEditing={editingEmployeeId === employee._id}
                                        onEditing={handleEditEmployee}
                                        onDelete={() => handleDeleteEmployee(employee._id)}
                                    />
                                </li>
                            ))}
                        </ol>
                    </div>
                )}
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
        </div>
    )
}
