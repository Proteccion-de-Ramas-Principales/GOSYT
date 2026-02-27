import { useAuthApi } from "@/hooks/useAuthApi";
import { useAuth } from "@/contexts/AuthContexts";
import { Iuser } from "@/types/auth";
import { showConfirmDialog, showErrorDialog } from "@/lib/swal";


export const useServices = () => {
    const { company, employees, setEmployees, user, setUser } = useAuth();
    const {  registerEmployee, updateProfile, getAllUsersByCompany, deleteUser, } = useAuthApi();
    
   // Funcion para crear un empleado
   const createEmployee = async (employee: FormData | Record<string, string | File | null>) => {
        try {
            const companyId = company?.id;
            if(!companyId){
                showErrorDialog(
                    "Error",
                    "No se encontro la empresa"
                );
                return;
            }        
            const response = await  registerEmployee(employee, {
                success: "Empleado registrado",
                errorTitle: "Error al registrar empleado"
            });
            if(response?.user){
                 setEmployees([...employees, response.user]) ;
            }
            return response;
           
        } catch (error: any) {
            console.error("Error al registrar empleado", error);
            showErrorDialog(
                "Error",
                error.message
            );
        };
   };

   // Funcion para actualizar un empleado
   const updateEmployee = async (employeeId: number | null, data: Iuser  | FormData | Record<string, string | File | null>) => {

     const id = employeeId || user?.id;
        if(!id){
            showErrorDialog(
                "Error",
                "No se encontro el empleado"
            );
            return;
        };

        const updatedEmployeeInList = (updateUser: Iuser) => {
            if(id === user?.id){
                setUser(updateUser);
                localStorage.setItem("user", JSON.stringify(updateUser));
            }
            const updatedEmployees = employees.map((emp) => emp.id === id ? updateUser : emp);
            setEmployees(updatedEmployees);
        };

        try {
            const response = await updateProfile(
                id,
                data,
                {
                    success: "Empleado actualizado",
                    errorTitle: " Error al actualizar empleado"
                }
            );
            if(response?.user){
                updatedEmployeeInList(response.user);
            }
            return response;
            
        } catch (error: any) {
            console.error("Error al actualizar empleado", error);
            showErrorDialog(
                "Error",
                error.message
            );
            
        }
   }


    // funcion para obtener los empleados
    const fetchEmployees = async (): Promise<Iuser[] | undefined> => {
 
        try {
            const companyId = company?.id;

            if (!companyId) {
                console.log("No se encontro id de la empresa");
                return;
            }
            
            const response = await getAllUsersByCompany(companyId, {
                success: "Empleados cargados",
                errorTitle: "Error al cargar empleados"
            });
            return response;
        } catch (error: any) {
            showErrorDialog(
                "Error",
                error.message
            );
            console.error("Error al cargar empleados", error);
        }

    }

    // funcion para eliminar un empleado
    const deleteEmployee = async (employeeId: number): Promise<boolean> => {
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
            const updatedEmployees = employees.filter((employee) => employee.id !== employeeId);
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
        createEmployee,
        updateEmployee,
        deleteEmployee,
        fetchEmployees,
    }

}