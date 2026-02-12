import { useCallback, useState } from "react";
import Swal from "sweetalert2";
import { peticionAuth } from "../utils/http/request.js";
import type { Iuser } from "../types/auth.js"
import { ApiResponse, LoginPayload, RegisterPayload, RegisterUpdateResponse,   } from "../types/auth.js";



// Tipos de mensajes personalizados opcionales
interface AlertMessages {
  success?: string,
  errorTitle?: string,
  error?: string
};

export function useAuthApi() {
  const [loading, setLoading] = useState<boolean>(false);


  // 1. Función para mostrar errores genéricos con Swal
  const showError = useCallback((titulo: string, mensaje: string) => {
    Swal.fire({
      icon: "error",
      title: titulo,
      text: mensaje,
    });
  }, []);


  // Funcion helper que encapsula la peticionAuth
  const executeApiCall = useCallback(async <T>(
    endpoint: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    payload?: FormData | Record<string, any> | null,
    alertMessages?: AlertMessages | undefined,
    dataExtractor?: (response: any) => T,
  ): Promise<T> => {
    setLoading(true);
    try {
      const response = await peticionAuth(endpoint, payload, {
        method,
        onErrorMessage: (data) => data?.message ?? alertMessages?.error ?? "Error inesperado",
        onSuccessMessage: (data) => data?.message ?? alertMessages?.success ?? "Operacion exitosa",
      });
      // Mostrar toast de exito si se pasa un mensaje
      if (alertMessages?.success) {
        Swal.fire({
          icon: "success",
          title: alertMessages.success,
          toast: true,
          position: "top-end",
          timer: 1900,
          showConfirmButton: false
        });
      }
      // Delvoler extraccion personalizada de datos
      return dataExtractor ? dataExtractor(response) : response.data;

    } catch (error: unknown) {
      const errorTitle = alertMessages?.errorTitle ?? "Error";
      const errorMessage = error instanceof Error ? error.message : "Error inesperado";
      showError(errorTitle, errorMessage);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [showError]);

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


  // Función de registrar Administradores (registro) usando el helper executeApicall
  const registerAdmin = useCallback(async (
    payload: RegisterPayload | FormData,
    alertMessages: AlertMessages = {}
  ): Promise<ApiResponse> => {

    return executeApiCall(
      "register-admin",
      "POST",
      payload,
      alertMessages,
      (response: any) => response?.data // Extractor de datos personalizado
    )

  }, [executeApiCall])

  // Funcion para actualizar perfiles  de empleados como admin.jefes y tecnicos usando el helper executeApicall
  const updateProfile = useCallback(async (
    id: string | undefined,
    payload: RegisterUpdateResponse | FormData,
    alertMessages: AlertMessages = {}): Promise<RegisterUpdateResponse> => {
    return executeApiCall(
      `update-user/${id}`,
      "PUT",
      payload,
      alertMessages,
      (response: any) => response?.data
    )

  }, [executeApiCall]);

  // Funcion hook para registrar empleados(registro) usando el helper executeApicall
  const registerEmployee = useCallback(async (
    payload: RegisterPayload | FormData | Record<string, any>,
    alertMessages: AlertMessages = {}
  ): Promise<RegisterUpdateResponse> => {

    return executeApiCall(
      "register-user",
      "POST",
      payload,
      alertMessages,
      (response: any) => response?.data
    )

  }, [executeApiCall])

  // funcion para obtener todos los ususarios de una empresa usando el helper executeApicall
  const getAllUsersByCompany = useCallback(async (
    companyId: string,
    alertMessages: AlertMessages = {}
  ): Promise<Iuser[]> => {
    return executeApiCall(
      `users-company/${companyId}`,
      "GET",
      null,
      alertMessages,
      (response: any) => response?.data ?? []
    )

  }, [executeApiCall])

  // Funcion hook para eliminar un usuario usando el helper executeApicall
  const deleteUser = useCallback(async (
    id: string, 
    alertMessages: AlertMessages = {}) => {
    return executeApiCall(
      `delete-user/${id}`,
      "DELETE",
      null,
      alertMessages,
      (response: any) => response?.data
    )
  }, [executeApiCall]);



  // Devolvemos lo que el componente necesita
  return {
    loading,
    login,
    registerAdmin,
    updateProfile,
    registerEmployee,
    getAllUsersByCompany,
    deleteUser,
  };
}