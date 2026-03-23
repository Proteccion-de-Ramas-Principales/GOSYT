import { useCallback } from "react";
import { useApiExecutor, AlertMessages } from "@/hooks/useApiExecutor.js";
import type { Iuser } from "../types/auth.js"
import { ApiResponse, LoginPayload, RegisterPayload, RegisterUpdateResponse } from "../types/auth.js";

export function useAuthApi() {
  const { loading, executeApiCall } = useApiExecutor();

  // Función de registrar owner y empresa (registro) usando el helper executeApicall
  const registerOwnerAndCompany = useCallback(async (
    payload: RegisterPayload | FormData,
    alertMessages: AlertMessages = {}
  ): Promise<ApiResponse> => {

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
    payload: LoginPayload,
    alertMessages: AlertMessages = {}) => {

    return executeApiCall<ApiResponse>(
      "login-users",
      "POST",
      payload,
      alertMessages,
      (response: any) => response?.data
    );
  }, [executeApiCall]);

  // Funcion hook para registrar empleados(registro) usando el helper executeApicall
  const registerEmployee = useCallback(async (
    payload: RegisterPayload | FormData | Record<string, any>,
    alertMessages: AlertMessages = {}
  ): Promise<RegisterUpdateResponse> => {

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
    alertMessages: AlertMessages = {}
  ): Promise<ApiResponse> => {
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
    payload: RegisterUpdateResponse | FormData | Record<string, any>,
    alertMessages: AlertMessages = {}): Promise<RegisterUpdateResponse> => {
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
    alertMessages: AlertMessages = {}
  ): Promise<Iuser[]> => {
    return executeApiCall(
      `users/company/${companyId}`,
      "GET",
      null,
      alertMessages,
      (response: any) => response?.data ?? []
    )

  }, [executeApiCall])

  // Funcion hook para eliminar un usuario usando el helper executeApicall
  const deleteUser = useCallback(async (
    id: number, 
    alertMessages: AlertMessages = {}) => {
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
    alertMessages: AlertMessages = {}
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
