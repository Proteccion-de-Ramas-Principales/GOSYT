import { useAuthApi } from "@/hooks/UseAuthApi";
import { useAuth } from "@/contexts/AuthContexts";
import { Iuser } from "@/types/auth";
import { showConfirmDialog, showErrorDialog } from "@/services/swalAlert";


export const useServices = () => {
    const { user, employess, setEmployess } = useAuth();
    const { getAllUsersByCompany, deleteUser } = useAuthApi();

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



    // funcion para eliminar un empleado
    const deleteEmployee = async (employeeId: string): Promise<boolean> => {
        const result = await showConfirmDialog(
            "Eliminar Empleado",
            "¿Estas seguro de eliminar este empleado?"
        );

        if (!result.isConfirmed) return false;

        try {
            await deleteUser(employeeId, {
                success: "Empleado eliminado",
                errorTitle: "Error al eliminar empleado"
            });
            const updatedEmployees = employess.filter((employee) => employee._id !== employeeId);
            setEmployess(updatedEmployees);
            return true;
        } catch (error: unknown) {
            console.error(error);
            showErrorDialog(
                "Error",
                "Error al eliminar empleado"
            )
            return false;
        }
    };

    return {
        fetchEmployees,
        deleteEmployee,
    }

}