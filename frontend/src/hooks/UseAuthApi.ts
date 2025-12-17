import { useCallback, useState } from "react";
import Swal from "sweetalert2";
import { peticionAuth } from "../utils/PeticionAuth.js";
import type { Iuser } from "../types/auth.js"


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


  // 2. Función de login
  const login = useCallback(async (payload: loginPayload, mensajes: Messages = {}): Promise<ApiResponseLogin> => {
    // payload: { email, password } u otros campos requeridos por la API
    setLoading(true);
    try {
      // 3. Llamada a la API usando el helper peticionAuth
      const result = await peticionAuth("login-users", payload, {
        method: "POST",
        // 4. Mensajes personalizados basados en la respuesta de la API
        onErrorMessage: (data) => data?.message ?? "Error de login",
        onSuccessMessage: (data) => data?.message ?? mensajes.success ?? "Login exitoso",
      });

      // 5. Opción de mostrar un toast de éxito si se pasa un mensaje
      if (mensajes?.success) {
        Swal.mixin({
          icon: "success",
          title: mensajes.success,
          toast: true,
          position: "top-end",
          timer: 1900,
          showConfirmButton: false
        });
      }

      // 6. Devolvemos los datos de la respuesta para que el componente pueda usarlos

      return result.data;

    } catch (err: unknown) {
      // 7. Mostramos el mensaje que venga del backend
      const errorTitle = mensajes?.errorTitle ?? "Error"
      const errorMessage = err instanceof Error ? err.message : "Error Login";
      showError(errorTitle, errorMessage);
      throw err; // re-lanzamos para quien llame pueda manejarlo si quiere
    } finally {
      setLoading(false); // 8. Siempre limpiamos el estado de carga
    }
  }, [showError]);

  // 9. Función de registrar Administradores (registro)
  const registerAdmin = useCallback(async (payload: registerPayload | FormData, mensajes: Messages = {}): Promise<ApiResponse<any>> => {
    setLoading(true);
    try {
      const result = await peticionAuth("register-admin", payload, {
        method: "POST",
        onErrorMessage: (data) => data?.message ?? "Error de registro",
        onSuccessMessage: (data) => data?.message ?? mensajes.success ?? "Registro exitoso",
      });
      if (mensajes?.success) {
        Swal.fire({
          icon: "success",
          title: mensajes.success,
          toast: true,
          position: "top-end",
          timer: 2000,
          showConfirmButton: false
        });
      }
      return result.data;
    } catch (err: unknown) {
      const errorTitle = mensajes?.errorTitle ?? "error";
      const errorMessage = err instanceof Error ? err.message : "Error Registro"
      showError(errorTitle, errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [showError]);

  // 2 Funcion para actualizar perfil
  const updateProfile = useCallback(async (id: string | undefined, payload: FormData | Record<string, string | File | null>, mensajes: Messages = {}): Promise<updateResponse> => {
    setLoading(true);
    try {
      const result = await peticionAuth(`update-user/${id}`, payload, {
        method: "PUT",
        onErrorMessage: (data) => data?.message ?? "Error al actualizar Perfil",
        onSuccessMessage: (data) => data?.message ?? mensajes.success ?? "perfil Actualizado",
      });

      if (mensajes?.success) {
        Swal.fire({
          icon: "success",
          title: mensajes.success,
          toast: true,
          timer: 4000,
          showConfirmButton: true
        });
      }
      console.log("resultado:", result)
      return result.data;
    } catch (error: unknown) {
      const errorTitle = mensajes?.errorTitle ?? "Error";
      const errorMessage = error instanceof Error ? error.message : "Error al actulizar perfil";
      showError(errorTitle, errorMessage);
      throw error;
    } finally {
      setLoading(false); // LIMPIAMOS EL ESTADO DE CARGA SIEMPRE
    }

  }, [showError]);

  // 3) Funcion hook para registrar empleados(registro)
  const registerEmployee = useCallback(async (payload: FormData | Record<string, string | File | null>, mensajes: Messages = {}): Promise<Iuser> => {

    setLoading(true);
    console.log("entrando al hook :")
    try {
      const result = await peticionAuth("register-user", payload, {
        method: "POST",
        onErrorMessage: (data) => data?.message ?? "Error de registro",
        onSuccessMessage: (data) => data?.message ?? mensajes.success ?? "Registro exitoso",
      });
      if (mensajes?.success) {
        Swal.fire({
          icon: "success",
          title: mensajes.success,
          toast: true,
          position: "top-end",
          timer: 2000,
          showConfirmButton: false
        });
      }
      return result?.data?.result?.user;
    } catch (err: unknown) {
      const errorTitle = mensajes?.errorTitle ?? "Error";
      const errorMessage = err instanceof Error ? err.message : "Error registro";
      showError(errorTitle, errorMessage);
      throw err;

    } finally {
      setLoading(false);
    }

  }, [showError])

  // 4 Hook para obtener todos los ususarios de una empresa
  const getAllUsersByCompany = useCallback(async (companyId: string, mensajes: Messages = {}) => {
    setLoading(true);
    console.log("entrando al hook getAllUsersByCompany");
    try {
      const response = await peticionAuth(`users-company/${companyId}`, null, {
        method: 'GET',
        onErrorMessage: (data: any) => data?.message ?? 'Error al obtener empleados',
        onSuccessMessage: (data: any) => data?.message ?? mensajes.success ?? 'Empleados obtenidos'
      });
      if (mensajes?.success) {
        Swal.fire({
          icon: 'success',
          titleText: mensajes.success,
          toast: true,
          position: 'top-end',
          timer: 2000,
        });
      }
      console.log("response desde getAllUserBycompany", response);
      return response.data.result ?? response.data;
    } catch (error) {
      const errorTitle = mensajes?.errorTitle ?? "Error";
      const errorMessage = error instanceof Error ? error.message : "Error al obtener empleados";
      showError(errorMessage, errorTitle);
      throw error;
    } finally {
      setLoading(false);
    }

  }, [showError]);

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