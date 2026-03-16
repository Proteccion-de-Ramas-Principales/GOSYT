import { useCallback, useState } from "react";
import { peticionAuth } from "../utils/http/request.js";
import { showErrorAlert, showSuccessToast } from "../utils/alert.js";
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
  const showError = useCallback((title: string, message: string) => {
    showErrorAlert(title, message)
  }, []);

  type DataExtractor<T> = (response: any) => T;

  // Funcion helper que encapsula la peticionAuth
  const executeApiCall = useCallback(async <T>(
    endpoint: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    payload?: FormData | Record<string, any> | null,
    alertMessages?: AlertMessages | undefined,
    dataExtractor?: DataExtractor<T>,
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
         showSuccessToast(alertMessages.success);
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
  ): Promise<ApiResponse> => {
    return executeApiCall(
      "me",
      "GET",
      null,
      alertMessages,
      (response: any) => response?.data
    )
  }, [executeApiCall]);
  
  // 7. Función para obtener el historial de pagos de la empresa
  const getPaymentHistory = useCallback(async (
    alertMessages: AlertMessages = {}
  ): Promise<any[]> => {
    return executeApiCall(
      "payments/history",
      "GET",
      null,
      alertMessages,
      (response: any) => response?.data ?? []
    )
  }, [executeApiCall]);

  // 8. Función para obtener todos los planes disponibles
  const getAllPlansService = useCallback(async (
    alertMessages: AlertMessages = {}
  ): Promise<any[]> => {
    return executeApiCall(
      "payments/plans",
      "GET",
      null,
      alertMessages,
      (response: any) => response?.data ?? []
    )
  }, [executeApiCall]);

  // 9. Función para crear una sesión de checkout de Stripe
  const createCheckoutSession = useCallback(async (
    payload: { planId: number, priceId: string, amount: number, currency: string, days: number , email: string, companyId: number },
    alertMessages: AlertMessages = {}
  ): Promise<{ url: string }> => {
    return executeApiCall(
      "payments/create-checkout-session",
      "POST",
      payload,
      alertMessages,
      (response: any) => response?.data
    )
  }, [executeApiCall]);



  // Devolvemos lo que el componente necesita
  return {
    loading,
    login,
    registerOwnerAndCompany,
    updateProfile,
    registerEmployee,
    getAllUsersByCompany,
    deleteUser,
    getPaymentHistory,
    getAllPlansService,
    createCheckoutSession,
    getMe,
  };
}
