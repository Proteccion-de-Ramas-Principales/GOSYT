import { useAuthApi } from "@/hooks/UseAuthApi";
import { useAuth } from "@/contexts/AuthContexts";
import { Iuser } from "@/types/auth";


export const useServices = () => {
    const { user } = useAuth();
    const { getAllUsersByCompany } = useAuthApi();

    // funcion para obtener los empleados
    const fetchEmployees = async (): Promise<Iuser[] | undefined> => {

        try {
            const companyId = user?.company._id;
            if (!companyId) {
                console.log("No se encontro id de la empresa");
                return;
            }
            const response = await getAllUsersByCompany(companyId, {
                success: "Empleados cargados",
                errorTitle: "Error al cargar empleados"
            });
            return response;
        } catch (error) {
            console.error(error);
            return;
        }

    }

    return {
        fetchEmployees
    }


}