import { useCallback, useState } from "react";
import Swal from "sweetalert2";
import { peticionAuth } from "../utils/PeticionAuth.js";
import type { Iuser } from "../types/auth.js"
import { data } from "react-router-dom";


// Tipos de mensajes personalizados opcionales
interface Messages {
  success?: string,
  errorTitle?: string,
  error?: string
};

// Tipos para el resultado que devuelve el helper peticionSuth
interface ApiResponse<T = any> {
  ok: boolean,
  data: T,
  message?: string,
  token?: string,
};

// Tipo de respuesta expecificamente para login
interface ApiResponseLogin {
  token: string,
  user: Iuser,
}

// Payloads para  login 
interface loginPayload {
  email: string,
  password: string,
};

//Payload para rgistros de usuarion como admn,jefes, tecnicos
interface registerPayload extends Iuser { };

// respuesta esparada par actulizar perfil
interface updateResponse {
  user?: Iuser,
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
    payload?: any,
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE',
    mensajes?: Messages | undefined,
    dataExtractor?: (result: any) => T,
  ): Promise<T> => {
    setLoading(true);
    try {
      const result = await peticionAuth(endpoint, payload, {
        method,
        onErrorMessage: (data) => data?.message ?? mensajes?.error ?? "Error inesperado",
        onSuccessMessage: (data) => data?.message ?? mensajes?.success ?? "Operacion exitosa",
      });
      // Mostrar toast de exito si se pasa un mensaje
      if (mensajes?.success) {
        Swal.fire({
          icon: "success",
          title: mensajes.success,
          toast: true,
          position: "top-end",
          timer: 1900,
          showConfirmButton: false
        });
      }
      // Delvoler extraccion personalizada de datos
      return dataExtractor ? dataExtractor(result) : result.data;

    } catch (error: unknown) {
      const errorTitle = mensajes?.errorTitle ?? "Error";
      const errorMessage = error instanceof Error ? error.message : "Error inesperado";
      showError(errorTitle, errorMessage);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [showError]);

  // Funcion para login usando el helper executeApiCall
  const login = useCallback(async (payload: loginPayload, mensajes: Messages = {}) => {
    return executeApiCall<ApiResponseLogin>(
      "login-users",
      payload,
      "POST",
      mensajes
    );
  }, [executeApiCall]);


  // 9. Función de registrar Administradores (registro)
  const registerAdmin = useCallback(async (
    payload: registerPayload | FormData | Record<string, string | File | null>,
    mensajes: Messages = {}
  ): Promise<ApiResponse<any>> => {

    return executeApiCall(
      "register-admin",
      payload,
      "POST",
      mensajes,
      (result: ApiResponse<any>) => result?.data // Extractor de datos personalizado
    )

  }, [executeApiCall])

  // 2 Funcion para actualizar perfiles  de empleados como admin.jefes y tecnicos
  const updateProfile = useCallback(async (id: string | undefined, payload: FormData | Record<string, string | File | null>, mensajes: Messages = {}): Promise<updateResponse> => {
    return executeApiCall(
      `update-user/${id}`,
      payload,
      "PUT",
      mensajes,
      (result: any) => result?.data
    )
  }, [executeApiCall]);

  // 3) Funcion hook para registrar empleados(registro)
  const registerEmployee = useCallback(async (
    payload: FormData | Record<string, string | File | null>,
    mensajes: Messages = {}
  ): Promise<Iuser> => {

    return executeApiCall(
      "register-user",
      payload,
      "POST",
      mensajes,
      (result: ApiResponse<Iuser>) => result?.data
    )

  }, [executeApiCall])

  // 4 Hook para obtener todos los ususarios de una empresa
  const getAllUsersByCompany = useCallback(async (
    companyId: string,
    mensajes: Messages = {}
  ) => {
    return executeApiCall(
      `users-company/${companyId}`,
      null,
      "GET",
      mensajes,
      (result) => result?.data?.result ?? result?.data
    )

  }, [executeApiCall])



  // 11. Devolvemos lo que el componente necesita
  return {
    loading,
    login,
    registerAdmin,
    updateProfile,
    registerEmployee,
    getAllUsersByCompany,
  };
}