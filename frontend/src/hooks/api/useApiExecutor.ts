import { useCallback, useState } from "react";
import { request } from "@/services/http/request";
import { showSuccessToast, showErrorToast} from "@/services/alert";
import { IAlertMessages } from "@/types/messages";
import { IApiResponse } from "@/types/apiResponse";


// Tipo para la funcion que extrae los datos de la respuesta
export type DataExtractor<T = any> = (response: IApiResponse<any>) => T;

//hook para ejecutar peticiones
export const useApiExecutor = () => {
    // Estado de carga
    const [loading, setLoading] = useState(false);


    //Funcion helper que encapsula la request y maneja el estado de caraga y errores 
    const executeApiCall = useCallback(async<T = any>(
        endpoint: string,
        method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
        payload?: FormData | Record<string, any> | null,
        alertMessages?: IAlertMessages  | null,
        dataExtractor?: DataExtractor<T>,
    ): Promise<T> => {
        setLoading(true);
        try {
        const response = await request(endpoint, payload, {
            method,
        });
        // Mostrar toast de éxito usando el mensaje del backend si existe,
        // o el mensaje hardcodeado como fallback
        const successMsg =  alertMessages?.success;
        if (successMsg ) {
            
            showSuccessToast(successMsg);
        }
        // Devolver extracción personalizada de datos o la respuesta completa
        return (dataExtractor ? dataExtractor(response) : response) as T;


        } catch (error: unknown) {
        const errorTitle = alertMessages?.errorTitle ?? "Error en el servidor";
        const errorMessage = error instanceof Error ? error.message : "Error inesperado";
        showErrorToast(errorTitle, errorMessage);
        console.log('debug error: desde useApiexecutor:', `${error}, ${errorTitle}, ${errorMessage}`);
        throw error; 
        } finally {
        setLoading(false);
        }
    }, []);

    return { loading, executeApiCall };
};