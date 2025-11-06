import { useCallback, useState } from "react";
import Swal from "sweetalert2";
import {peticionAuth} from "../services/PeticionAuth";


// Tipos de mensajes personalizados opcionales
interface Mensajes{
  success?: string,
  errorTitle?: string,
  error?: string
};

// Tipos para el resultado que devuelve el helper peticionSuth
interface ApiResponse<T = any>{
  ok: boolean,
  data: T,
  message?: string,
  token?: string,
};

interface ApiResponseLogin {
  token: string,
  user: {
    _id: string,
    firstName: string,
    seconName?: string,
    firstLastName?: string,
    secondLastName?: string,
    role?: string,
    codigoPais?: string,
    telefono?: string,
    email?: string,
    password?:string,
    avatar? :  string,
  }
}

// Payloads para  login 
interface loginPayload{
  email: string,
  password: string,
};

interface registerPayload{
  firstName: string,
  secondName?: string,
  firstLastName: string,
  secondLastName?: string,
  role?: string,
  email: string,
  password:string,
};


interface updateResponse{
  user: {
    _id: string,
    firstName: string,
    secondName?: string,
    firstLastName?: string,
    secondLastName?: string,
    role?: string,
    codigoPais?: string,
    telefono?: string,
    email?: string,
    password?:string,
    avatar? : string,
  }
};



export function useAuthApi() {
  const [loading, setLoading] = useState<boolean>(false);
  

  // 1. Función para mostrar errores genéricos con Swal
  const mostrarError = useCallback((titulo: string, mensaje: string) => {
    Swal.fire({
      icon: "error",
      title: titulo,
      text: mensaje,
    });
  }, []);

  // 2. Función de login
  const login = useCallback(async (payload: loginPayload, mensajes: Mensajes = {}): Promise<ApiResponseLogin> => {
    // payload: { email, password } u otros campos requeridos por la API
    setLoading(true);
    try {
      // 3. Llamada a la API usando el helper peticionAuth
      const result = await peticionAuth("login-users", payload, {
        method: "POST",
        // 4. Mensajes personalizados basados en la respuesta de la API
        onErrorMessage: (data) => data?.message ??  "Error de login",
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
          showConfirmButton: false });  
      }

      // 6. Devolvemos los datos de la respuesta para que el componente pueda usarlos
      
      return result.data;

    } catch (err: unknown) {
      // 7. Mostramos el mensaje que venga del backend
      const errorTitle = mensajes?.errorTitle ?? "Error"
      const errorMessage = err instanceof Error ? err.message : "Error Login";
      mostrarError(errorTitle , errorMessage);
      throw err; // re-lanzamos para quien llame pueda manejarlo si quiere
    } finally {
      setLoading(false); // 8. Siempre limpiamos el estado de carga
    }
  }, [mostrarError]);

  // 9. Función de registrar Administradores (registro)
  const registrarAdmin = useCallback(async (payload: registerPayload | FormData , mensajes: Mensajes = {}): Promise<ApiResponse<any>> => {
    setLoading(true);
    try {
      const result  = await peticionAuth("register-admin", payload , {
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
          showConfirmButton: false });
      }
      return result.data;
    } catch (err: unknown) {
      const errorTitle = mensajes?.errorTitle ?? "error";
      const errorMessage = err instanceof Error ? err.message : "Error Registro"
      mostrarError(errorTitle, errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [mostrarError]);

  // 10 Funcion para actualizar perfil
  const actualizarPerfil = useCallback(async (id: string | undefined, payload:  FormData | Record<string, string | File | null>, mensajes:Mensajes = {}): Promise<updateResponse> => {
    setLoading(true); 
    try{
      const result = await peticionAuth(`update-user/${id}`, payload, {
        method: "PUT",
        onErrorMessage: (data) => data?.message ?? "Error al actualizar Perfil",
        onSuccessMessage: (data) => data?.message ?? mensajes.success ?? "perfil Actualizado",
      });

      if(mensajes?.success){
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
    } catch (error: unknown){
      const errorTitle = mensajes?.errorTitle ?? "Error";
      const errorMessage = error instanceof Error? error.message : "Error al actulizar perfil";
      mostrarError(errorTitle, errorMessage);
      throw error;
    } finally {
      setLoading(false); // LIMPIAMOS EL ESTADO DE CARGA SIEMPRE
    }

  },[mostrarError]);

  // 11) Funcion hook para registrar empleados(registro)
  const registerEmployee = useCallback(async(payload: FormData | Record<string, string |File | null>, mensajes: Mensajes={}): Promise<ApiResponse<any>> =>{

    setLoading(true);
    console.log("entrando al hook :")
    try{
      const result = await peticionAuth("register-user", payload, {
        method: "POST",
        onErrorMessage: (data) => data?.message ?? "Error de registro",
        onSuccessMessage: (data) => data?.message ?? mensajes.success ?? "Registro exitoso",
      });
      if(mensajes?.success){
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
      const errorTitle = mensajes?.errorTitle ?? "Error";
      const errorMessage = err instanceof Error ? err.message : "Error registro";
      mostrarError(errorTitle, errorMessage);
      throw err;
      
    }finally{
      setLoading(false);
    }

  },[mostrarError])

  // 11. Devolvemos lo que el componente necesita
  return {
    loading,
    login,
    registrarAdmin,
    actualizarPerfil,
    registerEmployee,
  };
}