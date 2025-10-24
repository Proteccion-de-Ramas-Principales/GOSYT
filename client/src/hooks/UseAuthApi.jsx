import { useCallback, useState } from "react";
import Swal from "sweetalert2";
import { peticionAuth } from "../helper/PeticionAuth";



export function useAuthApi() {
  const [loading, setLoading] = useState(false);

  // 1. Función para mostrar errores genéricos con Swal
  const mostrarError = useCallback((titulo, mensaje) => {
    Swal.fire({
      icon: "error",
      title: titulo,
      text: mensaje,
    });
  }, []);

  // 2. Función de login
  const login = useCallback(async (payload, mensajes = {}) => {
    // payload: { email, password } u otros campos requeridos por la API
    setLoading(true);
    try {
      // 3. Llamada a la API usando el helper peticionAuth
      const result = await peticionAuth("/login-users", payload, {
        method: "POST",
        // 4. Mensajes personalizados basados en la respuesta de la API
        onErrorMessage: (data) => data?.message ??  "Error de login",
        onSuccessMessage: (data) => data?.message ?? mensajes.success ?? "Login exitoso",
      });

      // 5. Opción de mostrar un toast de éxito si se pasa un mensaje
      if (mensajes?.success) {
        Swal.fire({
          icon: "success", 
          title: mensajes.success, 
          toast: true, 
          position: "top-end", 
          timer: 1900, 
          showConfirmButton: false });  
      }

      // 6. Devolvemos los datos de la respuesta para que el componente pueda usarlos
      
      return result.data;

    } catch (err) {
      // 7. Mostramos el mensaje que venga del backend
      const errorTitle = mensajes?.errorTitle ?? "Error"
      const errorMessage = err?.message ?? "Error Login"
      mostrarError(errorTitle , errorMessage);
      throw err; // re-lanzamos para quien llame pueda manejarlo si quiere
    } finally {
      setLoading(false); // 8. Siempre limpiamos el estado de carga
    }
  }, [mostrarError]);

  // 9. Función de registrar (registro)
  const registrar = useCallback(async (payload, mensajes = {}) => {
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
          showConfirmButton: false });
      }
      return result.data;
    } catch (err) {
      const errorTitle = mensajes?.errorTitle ?? "error";
      const errorMessage = err?.message ?? "Error Registro"
      mostrarError(errorTitle, errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [mostrarError]);

  // 10 Funcion para actualizar perfil
  const actualizarPerfil = useCallback(async (id, payload, mensajes = {}) => {
    setLoading(true); 
    try{
      const result = await peticionAuth(`/updatedemo/${id}`, payload, {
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
    } catch (error){
      const errorTitle = mensajes?.errorTitle ?? "Error";
      const errorMessage = error?.message ?? "Error al actulizar perfil";
      mostrarError(errorTitle, errorMessage);
      throw error;
    } finally {
      setLoading(false); // LIMPIAMOS EL ESTADO DE CARGA SIEMPRE
    }

  },[mostrarError]);

  // 11. Devolvemos lo que el componente necesita
  return {
    loading,
    login,
    registrar,
    actualizarPerfil,
  };
}