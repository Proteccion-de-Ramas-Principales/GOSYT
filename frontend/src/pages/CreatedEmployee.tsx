import { MainForm } from "../components/MainForm"
import { useAuth } from "../contexts/AuthContexts"
import { CardEmpleados } from "../components/CardEmpleados";
import { useEffect, useState } from "react";
import { useServices } from "@/hooks/UseServices";
import { Iuser } from "@/types/auth";



export function CreatedEmployee() {
    const { user, employess } = useAuth();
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
    }, [showEmployeeList, employess])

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
        <>
            {/* Section crear empleados y lista de empleados existentes */}

            <section className="flex justify-center  items-center mb-2 w-full gap-5 mt-2 lg:ml-[150px] max-[1165px]:flex-col">
                <div className="mb-2 w-auto flex gap-2 p-2 items-center justify-center max-[350px]:flex-col">
                    <label htmlFor="buscar">Buscar empleado:</label>
                    <input
                        id="buscar"
                        type="text"
                        placeholder="Nombre de empleado..."
                        className="bg-white p-2 rounded-2xl"
                    />
                </div>
                <div className="flex  gap-2 max-[350px]:flex-col">
                    <button
                        onClick={toggleEmployeeList}
                        className="w-auto px-4 h-[50px] bg-blue-500 text-white  rounded-2xl cursor-pointer hover:bg-blue-600 transition-colors">
                        {showEmployeeList ? "Ocultar Empleados" : "Mostrar todos los empleados"}
                    </button>
                    <button
                        onClick={toggleCreatingEmployee}
                        className="w-auto px-4 h-[50px] bg-blue-500 text-white p-2 rounded-2xl cursor-pointer hover:bg-blue-600 transition-colors"
                    >
                        {creatingEmployee ? "Cancelar Creacion" : "Crear Empleado"}
                    </button>
                </div>

            </section>
            <section className="w-full ">
                <div className="p-4 w-full h-auto flex">
                    {/* Aqui va el componentes card lista de empleados si showEmployeeList es true */}
                    {
                        showEmployeeList && (
                            <div className="overflow-y-scroll h-full w-full shadow-2xl bg-black/50 rounded-2xl lg:ml-[295px]  p-2 lg:max-h-[600px] max-[1023px]:h-[350px] ">
                                <ol className="">
                                    {employess?.map((employee: Iuser) => (
                                        <li key={employee._id} className="mb-1">
                                            <CardEmpleados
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
                        )
                    }

                </div>

                {
                    creatingEmployee && (
                        <div className="fixed  top-0 left-0 w-full h-full bg-black/50 flex items-center justify-center p-4 z-50 ">
                            <div className="relative w-full max-w-3xl top-10">
                                <button
                                    onClick={toggleCreatingEmployee}
                                    className=" absolute -top-16 right-0 w-[50px] h-[50px]  bg-red-500 text-white font-extrabold p-2 rounded-2xl cursor-pointer hover:bg-red-600 transition-colors flex items-center justify-center"

                                >
                                    X
                                </button>
                                <MainForm
                                    mode="create"
                                    onCloseModal={toggleCreatingEmployee}
                                    className="w-full grid bg-white shadow-lg p-6 rounded-2xl grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 max-h-[85vh] overflow-y-auto"
                                />
                            </div>
                        </div>
                    )
                }
                {
                    editingEmployeeId && (
                        <div className="fixed top-0 left-0 w-full h-full bg-black/50 flex items-center justify-center p-4 z-50">
                            <div className="relative w-full max-w-3xl top-10">
                                <button
                                    onClick={() => setEditingEmployeeId(null)}
                                    className="absolute -top-16 right-0 w-[50px] h-[50px] bg-red-500 text-white font-extrabold rounded-2xl cursor-pointer hover:bg-red-600 transition-colors flex items-center justify-center"
                                >
                                    X
                                </button>
                                <MainForm
                                    mode="edit"
                                    employeeId={editingEmployeeId}
                                    onCloseModal={closedModal}
                                    className="w-full grid bg-white shadow-lg p-6 rounded-2xl grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 max-h-[85vh] overflow-y-auto"
                                />
                            </div>
                        </div>
                    )
                }
            </section>
            <section className="w-full h-full flex justify-center items-center">
                <div className="w-full m-auto bg-amber-200">
                    <h2 className="text-center font-bold text-2xl mb-4">Crear Nuevo Empleado para {user?.company.name}</h2>
                    {/* <MainForm
                        mode="create"
                        onCloseModal={closedModal}
                    /> */}
                </div>
            </section>
        </>
    )
}
