import { useCallback, useState } from "react";
import Swal from "sweetalert2";
import { peticion} from "../helper/apiHelper";

export function useAuthApi(){
    const [loading, setLoading] = useState(false);

    // 1 funcion para generar errores   genericos con Swall
    const mostrarError = useCallback((titulo, mensaje)=>{
        Swal.fire({
            icon:"error",
            title: titulo,
            text:mensaje
        });

    },[]);

    // 2 funcion de login

    const login = useCallback(async (payload, mensajes = {}) => {
        // pauyload: datos y/o campos que recibe o requiere la Api
        setLoading(true);

        try {
            // 3 Llamada a la Api usando Helper
            const result = await peticion("logindemo", payload, {
                method: "POST",
                // 4 Mensajes  personalisados basados en la respuesta de la Api
                onErrorMessage: (data) => (data?.message ? data.message : "Error de login" ),
                onSuccessMessage: (data) => (data?.message ?? mensajes.success ?? "Login exitoso")
            });

            // 5 Opcion de mostrar un mesnaje de exitoso si se pasa un mensaje 
            if(mensajes?.success){
                Swal.fire({ 
                    icon: "success", 
                    title: mensajes.succes, 
                    toast: true,
                    position: "top-end", 
                    timer: 1500, 
                    showConfirmButton: false 
                });
            };

            // 6 Devolvemos los datos de la respuesta para que el componente pueda usarlos 
            return result.data;
            
        } catch (err) {
            // 7 mostrar un error especifico si se porporciono 
            mostrarError(mensajes?.errorTitle ?? "Error", err.message ?? "Error login");

            throw err;  // re-lanzamos para quien llame pueda manejarlo si quiere
            
        } finally {
            setLoading(false); // 8 siempre limpiar el estado de carga 
        }
    },[mostrarError]);
}