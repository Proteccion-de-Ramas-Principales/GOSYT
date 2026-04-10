import { useCallback, useState } from "react";
import { peticionAuth } from "@/services/http/request";
import { showSuccessToast, showErrorAlert} from "@/services/alert";
import { IAlertMessages } from "@/types/messages";


// Tipo para la funcion que extrae los datos de la respuesta
export type DataExtractor<T> = (response: any) => T;

//hook para ejecutar peticiones
export const useApiExecutor = () => {
    // Estado de carga
    const [loading, setLoading] = useState(false);

    // Función para mostrar errores genéricos con Swal
    const showError = useCallback((title: string, message: string) => {
        showErrorAlert(title, message)
    }, []);

    //Funcion helper que encapsula la peticionAuth y maneja el estado de caraga y errores 
    const executeApiCall = useCallback(async <T>(
        endpoint: string,
        method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
        payload?: FormData | Record<string, any> | null,
        alertMessages?: IAlertMessages | undefined,
        dataExtractor?: DataExtractor<T>,
    ): Promise<T> => {
        setLoading(true);
        try {
        const response = await peticionAuth(endpoint, payload, {
            method,
            onErrorMessage: (data) => data?.message ?? alertMessages?.error ?? "Error inesperado",
            onSuccessMessage: (data) => data?.message ?? alertMessages?.success ?? "Operacion exitosa",
        });
        // Mostrar toast de éxito usando el mensaje del backend si existe,
        // o el mensaje hardcodeado como fallback
        const successMsg = response?.data?.message ?? alertMessages?.success;
        if (successMsg) {
            showSuccessToast(successMsg);
        }
        // Devolver extracción personalizada de datos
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

    return { loading, executeApiCall };
};