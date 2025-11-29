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


    // Funcion toggle para mostrar/ocultar
    const toggleEmployeeList = () => {
        setShowEmployeeList(!showEmployeeList);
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

    return (
        <>
            {/* Section crear empleados y lista de empleados existentes */}

            <section className="h-full lg:ml-[295px] sm:ml-[5px] grid lg:grid-cols-2 sm:grid-cols-1 gap-2.5 mt-2">
                <button onClick={toggleEmployeeList}> {showEmployeeList ? "Ocultar Empleados" : "Mostrar Empleados"} </button>
                <div className="p-4 w-full h-auto">
                    <div>
                        <h2 className="font-bold">Lista empleados existentes</h2>
                    </div>
                    <div className="mb-2 flex gap-2 p-2 items-center justify-center">
                        <label htmlFor="buscar">Buscar empleado:</label>
                        <input
                            id="buscar"
                            type="text"
                            placeholder="Nombre de empleado..."
                            className="bg-white p-2 rounded-2xl"
                        />
                    </div>
                    {/* Aqui va el componentes card lista de empleados si showEmployeeList es true */}
                    {
                        showEmployeeList && (
                            <div className="overflow-y-scroll h-full lg:max-h-[600px] max-[1023px]:h-[350px] ">
                                <ol className="">
                                    {employess?.map((employee: any) => (
                                        <li key={employee._id} className="mb-1">
                                            <CardEmpleados
                                                firtsName={employee.firtsName}
                                                secondName={employee.secondName}
                                                firstLastName={employee.firstLastName}
                                                secondLastName={employee.secondLastName}
                                                email={employee.email}
                                                role={employee.role}
                                                telefono={employee.telefono}
                                            />
                                        </li>
                                    ))}
                                </ol>
                            </div>
                        )
                    }

                </div>
                <div>
                    <h2 className="text-center font-bold text-2xl mb-4">Crear Nuevo Empleado para {user?.company.name}</h2>
                    <MainForm
                        mode="create"
                    />
                </div>
            </section>
        </>
    )
}
