import { MainForm } from "../components/MainForm"
import { useAuth } from "../contexts/AuthContexts"
import { CardEmpleados } from "../components/CardEmpleados";
import { useAuthApi } from "../hooks/UseAuthApi";
import { useEffect, useState } from "react";



export function CreatedEmployee() {
    const { user, employess, setEmployess } = useAuth();
    const { getAllUsersByCompany } = useAuthApi();

    // Estado para mostrar la lista de empleados
    const [showEmployeeList, setShowEmployeeList] = useState<boolean>(false);

    // Estado para saber si ya se hizo el fetch de los empleados
    const [employeesFetched, setEmployeesFetched] = useState<boolean>(false);

    // Estado para saber si se esta editando un empledo:
    const [editingEmployeeId, setEditingEmployeeId] = useState<string | null>(null);

    // Funcion toggle para mostrar/ocultar
    const toggleEmployeeList = () => {
        setShowEmployeeList(!showEmployeeList);
    }

    // funcion para cerrar el modal de editar y enviarlo al hijo MainForm
    const closedModal = () => {
        setEditingEmployeeId(null);
    }

    // useEffct escucha para cargar los empleados
    useEffect(() => {
        if (showEmployeeList && !employeesFetched) {
            fetchEmployees();
            setEmployeesFetched(true);
        }
    }, [showEmployeeList, employess])


    const fetchEmployees = async () => {

        //console.log("entramos a la funcion buscar")

        try {
            const companyId = user?.company._id;
            //console.log("id de compañia", companyId)
            if (!companyId) {
                return console.error("No se encuentra empresa");
            }

            const response = await getAllUsersByCompany(companyId, {
                success: "Empleados cargados",
                errorTitle: "Error en la carga de empleados"
            });
            //console.log("solo response", response)
            //console.log("typo de response", typeof response);
            setEmployess(response);
        } catch (error) {
            console.error("error al buscar empleados");
        }
    }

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
    }

    return (
        <>
            {/* Section crear empleados y lista de empleados existentes */}

            <section className="flex justify-center mb-2 w-full lg:ml-[295px] sm:ml-[5px]  gap-2.5 mt-2">
                <button
                    onClick={toggleEmployeeList}
                    className="w-[250px] h-[50px] bg-blue-500 text-white p-2 rounded-2xl cursor-pointer hover:bg-blue-600 transition-colors">
                    {showEmployeeList ? "Ocultar Empleados" : "Mostrar todos los empleados"}
                </button>
                <div className="mb-2 w-auto flex gap-2 p-2 items-center justify-center">
                    <label htmlFor="buscar">Buscar empleado:</label>
                    <input
                        id="buscar"
                        type="text"
                        placeholder="Nombre de empleado..."
                        className="bg-white p-2 rounded-2xl"
                    />
                </div>

            </section>
            <section className="w-full ">
                <div className="p-4 w-full h-auto flex">
                    {/* Aqui va el componentes card lista de empleados si showEmployeeList es true */}
                    {
                        showEmployeeList && (
                            <div className="overflow-y-scroll h-full shadow-2xl bg-black/50 rounded-2xl p-2 lg:max-h-[600px] max-[1023px]:h-[350px] ">
                                <ol className="">
                                    {employess?.map((employee: any) => (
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
                                            />
                                        </li>
                                    ))}
                                </ol>
                            </div>
                        )
                    }

                </div>
                {
                    editingEmployeeId && (
                        <div className="fixed top-0 left-0 w-full h-full bg-black/50 flex items-center justify-center">
                            <button
                                onClick={() => setEditingEmployeeId(null)}
                                className="absolute top-10 right-21 bg-red-500 text-white p-2 rounded-2xl cursor-pointer hover:bg-red-600 transition-colors"
                            >
                                X
                            </button>
                            <MainForm
                                mode="edit"
                                employeeId={editingEmployeeId}
                                onCloseModal={closedModal}

                            />
                        </div>
                    )
                }
            </section>
            <div>
                <h2 className="text-center font-bold text-2xl mb-4">Crear Nuevo Empleado para {user?.company.name}</h2>
                <MainForm
                    mode="create"
                />
            </div>
        </>
    )
}
