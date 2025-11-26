import { MainForm } from "../components/MainForm"
import { useAuth } from "../contexts/AuthContexts"
import { CardEmpleados } from "../components/CardEmpleados";
import { useAuthApi } from "../hooks/UseAuthApi";



export function CreatedEmployee() {
    const { user, employess, setEmployess } = useAuth();
    const { getAllUsersByCompany } = useAuthApi();

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        console.log("entramos a la funcion buscar")

        try {
            const companyId = user?.company._id;
            console.log("id de compañia", companyId)
            if (!companyId) return console.error("No se encuentra empresa")
            console.log("entre a buscar empleados")
            const response = await getAllUsersByCompany(companyId, {
                success: "Empleados cargados",
                errorTitle: "Error en la carga de empleados"
            });
            setEmployess(response);
            console.log("empleados recibidos: ", response)
        } catch (error) {
            console.error("error al buscar empleados")
        }
    }

    return (
        <>
            {/* Section crear empleados y lista de empleados existentes */}

            <section className="h-full lg:ml-[295px] sm:ml-[5px] grid lg:grid-cols-2 sm:grid-cols-1 gap-2.5 mt-2">
                <button onClick={handleSubmit}>recojer empleados </button>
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
                    {/* Aqui va el componentes card lista de empleados */}
                    <div className="overflow-y-scroll h-full lg:max-h-[600px] max-[1023px]:h-[350px] ">
                        <ol className="">
                            <li className="mb-1">
                                <CardEmpleados />
                            </li>
                            <li className="mb-1">
                                <CardEmpleados />
                            </li>
                            <li className="mb-1">
                                <CardEmpleados />
                            </li>
                            <li className="mb-1">
                                <CardEmpleados />
                            </li>
                            <li className="mb-1">
                                <CardEmpleados />
                            </li>
                            <li className="mb-1">
                                <CardEmpleados />
                            </li>
                            <li className="mb-1">
                                <CardEmpleados />
                            </li>
                            <li className="mb-1">
                                <CardEmpleados />
                            </li>
                            <li className="mb-1">
                                <CardEmpleados />
                            </li>
                            <li className="mb-1">
                                <CardEmpleados />
                            </li>
                            <li className="mb-1">
                                <CardEmpleados />
                            </li>
                            <li className="mb-1">
                                <CardEmpleados />
                            </li>
                            <li className="mb-1">
                                <CardEmpleados />
                            </li>
                            <li className="mb-1">
                                <CardEmpleados />
                            </li>
                            <li className="mb-1">
                                <CardEmpleados />
                            </li>
                            <li className="mb-1">
                                <CardEmpleados />
                            </li>
                            <li className="mb-1">
                                <CardEmpleados />
                            </li>
                        </ol>
                    </div>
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
