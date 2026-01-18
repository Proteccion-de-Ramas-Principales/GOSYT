import { useAuthApi } from "@/hooks/UseAuthApi";
import { useAuth } from "@/contexts/AuthContexts";
import { Iuser } from "@/types/auth";
import { showConfirmDialog, showErrorDialog } from "@/services/swalAlert";


export const useServices = () => {
    const { user, employees, setEmployees } = useAuth();
    const { getAllUsersByCompany, deleteUser } = useAuthApi();

    // funcion para obtener los empleados
    const fetchEmployees = async (): Promise<Iuser[] | undefined> => {

        try {
            const companyId = user?.company._id;
            const role = user?.role;
            if (!companyId) {
                console.log("No se encontro id de la empresa");
                return;
            }
            if (role !== "administrador") {
                console.log("No tienes permiso");
                return;
            }
            const response = await getAllUsersByCompany(companyId, {
                success: "Empleados cargados",
                errorTitle: "Error al cargar empleados"
            });
            return response;
        } catch (error: any) {
            console.error("Error al caragr empleados", error);
            throw error.message;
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
            const updatedEmployees = employees.filter((employee) => employee._id !== employeeId);
            setEmployees(updatedEmployees);
            return true;
        } catch (error: any) {
            console.error(error);
            showErrorDialog(
                "Error",
                error.message
            )
            return false;
        }
    };

    return {
        fetchEmployees,
        deleteEmployee,
    }

}