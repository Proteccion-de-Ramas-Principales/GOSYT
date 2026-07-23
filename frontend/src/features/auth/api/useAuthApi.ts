import { useCallback } from "react";
import { useApiExecutor} from "@/hooks/api/useApiExecutor.js";
// Tipos de interfaces
import { IAlertMessages } from "@/types/messages.js";
import type { Iuser } from "@/types/auth.js"
import { IApiResponse } from "@/types/apiResponse.js";
import { ILoginPayload } from "@/types/payload.js";
import { IRegisterPayload } from "@/types/payload.js";
import { IRegisterUpdateResponse } from "@/types/apiResponse.js";


export function useAuthApi() {
  const { loading, executeApiCall } = useApiExecutor();

  // Función de registrar owner y empresa (registro) usando el helper executeApicall
  const registerOwnerAndCompany = useCallback(async (
    payload: IRegisterPayload | FormData,
    alertMessages: IAlertMessages = {}
  ): Promise<IApiResponse> => {

    return executeApiCall(
      "register-owner",
      "POST",
      payload,
      alertMessages,
      (response: any) => response?.data // Extractor de datos personalizado
    )

  }, [executeApiCall])

  // Funcion para login usando el helper executeApiCall
  const login = useCallback(async (
    payload: ILoginPayload,
    alertMessages: IAlertMessages = {}) => {

    return executeApiCall<IApiResponse>(
      "login-users",
      "POST",
      payload,
      alertMessages,
      (response: any) => response?.data
    );
  }, [executeApiCall]);

  // Funcion hook para registrar empleados(registro) usando el helper executeApicall
  const registerEmployee = useCallback(async (
    payload: IRegisterPayload | FormData | Record<string, any>,
    alertMessages: IAlertMessages = {}
  ): Promise<IRegisterUpdateResponse> => {

    return executeApiCall(
      "users/register-employee",
      "POST",
      payload,
      alertMessages,
      (response: any) => response?.data
    )

  }, [executeApiCall])

  // Funcion hook para registrar y actualizar empleados(masivamente) usando el helper executeApicall
  const registerEmployeesMassive = useCallback( async (
    payload: FormData,
    alertMessages: IAlertMessages = {}
  ): Promise<IApiResponse> => {
    return executeApiCall(
      "users/bulk-upload",
      "POST",
      payload,
      alertMessages,
      (response: any) => response?.data
    )

  }, [executeApiCall]); 

  // Funcion para actualizar perfiles  de empleados como admin.jefes y tecnicos usando el helper executeApicall
  const updateProfile = useCallback(async (
    id: number | null,
    payload: IRegisterUpdateResponse | FormData | Record<string, any>,
    alertMessages: IAlertMessages = {}): Promise<IRegisterUpdateResponse> => {
    return executeApiCall(
      `users/${id}`,
      "PUT",
      payload,
      alertMessages,
      (response: any) => response?.data
    )

  }, [executeApiCall]);

  // funcion para obtener todos los ususarios de una empresa usando el helper executeApicall
  const getAllUsersByCompany = useCallback(async (
    companyId: number,
    alertMessages: IAlertMessages = {}
  ): Promise<Iuser[]> => {
    return executeApiCall(
      `users/company/${companyId}`,
      "GET",
      null,
      alertMessages,
      (response: any) => response?.data?.user ?? []
    )

  }, [executeApiCall])

  // Funcion hook para eliminar un usuario usando el helper executeApicall
  const deleteUser = useCallback(async (
    id: number, 
    alertMessages: IAlertMessages = {}) => {
    return executeApiCall(
      `users/${id}`,
      "DELETE",
      null,
      alertMessages,
      (response: any) => response?.data
    )
  }, [executeApiCall]);

  // Función para obtener los datos del usuario actual (refrescar perfil)
  const getMe = useCallback(async (
    alertMessages: IAlertMessages = {}
  ): Promise<any> => {
    return executeApiCall(
      "me",
      "GET",
      null,
      alertMessages,
      (response: any) => response?.data
    )
  }, [executeApiCall]);
  
 
  // Devolvemos lo que el componente necesita
  return {
    loading,
    registerOwnerAndCompany,
    login,
    registerEmployee,
    registerEmployeesMassive,
    updateProfile,
    getAllUsersByCompany,
    deleteUser,
    getMe,
  };
}
