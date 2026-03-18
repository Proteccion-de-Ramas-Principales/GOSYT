import { useAuthApi } from "@/hooks/useAuthApi";
import { useAuth } from "@/contexts/AuthContexts";
import { Iuser } from "@/types/auth";
import { showConfirmDialog, showErrorDialog } from "@/lib/swal";

export const useServices = () => {
    const { company, employees, setEmployees, user, setUser } = useAuth();
    const {  registerEmployee, registerEmployeesMassive, updateProfile, getAllUsersByCompany, deleteUser, getPaymentHistory, getAllPlansService, createCheckoutSession } = useAuthApi();
    
   // Funcion para crear un solo empleado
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

   //Funcion para crear empleados masivamente
   const createEmployeesMassive = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    try {

        const companyId = company?.id;
        if(!companyId){
            showErrorDialog(
                "Error",
                "No se encontro la empresa"
            );
            return;
        }

        const response = await registerEmployeesMassive(formData, {
            success: "Archivo enviado correctamente",
            errorTitle: "Error al enviar archivo"
        });

        if(response && response.user && Array.isArray(response.user)){
            const newEmployees = response.user;

            const updateList = [...employees];
            newEmployees.forEach(newEmp => {
                const existIndex = updateList.findIndex(e => e.id === newEmp.id || e.email === newEmp.email);
                if(existIndex >=0){
                    updateList[existIndex] = newEmp //Actualiza el existente
                }else {
                    updateList.push(newEmp) // Agrega el nuevo
                }
            });
            setEmployees(updateList);
        }

        return response;
        
    } catch (erro: any) {
        console.error("Error al enviar archivo", erro);
        showErrorDialog(
            "Error",
            "Error al enviar archivo"
       );
    }
   }

   // Funcion para actualizar un empleado
   const updateEmployee = async (employeeId: number | undefined, data: Iuser  | FormData | Record<string, string | File | null>) => {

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

    // funcion para obtener el historial de pagos
    const fetchPaymentHistory = async () => {
        try {
            return await getPaymentHistory({
                errorTitle: "Error al cargar historial"
            });
        } catch (error) {
            console.error(error);
        }
    };

    // funcion para obtener los planes
    const fetchPlans = async () => {
        try {
            return await getAllPlansService({
                errorTitle: "Error al cargar planes"
            });
        } catch (error) {
            console.error(error);
        }
    };

    // funcion para iniciar checkout
    const checkoutPlan = async (plan: any) => {
        try {
            const payload = {
                planId: plan.id,
                planName: plan.name, // Añadido
                priceId: plan.priceId || "", 
                amount: plan.priceMonthly,
                currency: 'usd',
                days: 30, 
                email: user?.email || "",
                companyId: company?.id || 0
            };
            const response = await createCheckoutSession(payload, {
                success: "Redirigiendo a Stripe...",
                errorTitle: "Error al iniciar pago"
            });
            if (response?.url) {
                window.location.href = response.url;
            }
        } catch (error) {
            console.error(error);
        }
    };

    return {
        createEmployee,
        createEmployeesMassive,
        updateEmployee,
        deleteEmployee,
        fetchEmployees,
        fetchPaymentHistory,
        fetchPlans,
        checkoutPlan
    }

}