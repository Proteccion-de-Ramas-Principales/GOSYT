import { useCallback, useState } from "react";
import Swal from "sweetalert2";
import { peticion } from "./apiHelper";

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
      // 3. Llamada a la API usando el helper
      const result = await peticion("/login", payload, {
        method: "POST",
        // 4. Mensajes personalizados basados en la respuesta de la API
        onErrorMessage: (data) => (data?.message ? data.message : "Error de login"),
        onSuccessMessage: (data) => mensajes.success ?? "Login exitoso",
      });

      // 5. Opción de mostrar un toast de éxito si se pasa un mensaje
      if (mensajes?.success) {
        Swal.fire({ icon: "success", title: mensajes.success, toast: true, position: "top-end", timer: 1500, showConfirmButton: false });
      }

      // 6. Devolvemos los datos de la respuesta para que el componente pueda usarlos
      return result.data;
    } catch (err) {
      // 7. Mostramos un error específico si se proporcionó
      mostrarError(mensajes?.errorTitle ?? "Error", err.message ?? "Error al login");
      throw err; // re-lanzamos para quien llame pueda manejarlo si quiere
    } finally {
      setLoading(false); // 8. Siempre limpiamos el estado de carga
    }
  }, [mostrarError]);

  // 9. Función de registrar (registro)
  const registrar = useCallback(async (payload, mensajes = {}) => {
    setLoading(true);
    try {
      const result = await peticion("/register", payload, {
        method: "POST",
        onErrorMessage: (data) => (data?.message ? data.message : "Error de registro"),
        onSuccessMessage: (data) => mensajes.success ?? "Registro exitoso",
      });
      if (mensajes?.success) {
        Swal.fire({ icon: "success", title: mensajes.success, toast: true, position: "top-end", timer: 1500, showConfirmButton: false });
      }
      return result.data;
    } catch (err) {
      mostrarError(mensajes?.errorTitle ?? "Error", err.message ?? "Error al registro");
      throw err;
    } finally {
      setLoading(false);
    }
  }, [mostrarError]);

  // 10. Devolvemos lo que el componente necesita
  return {
    loading,
    login,
    registrar,
  };
}