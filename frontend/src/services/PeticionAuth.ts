import { useAuth } from "../contexts/AuthContexts";


export interface PeticionOptions{
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    headers?: Record<string, string>;
    onErrorMessage?: (data: any) => string;
    onSuccessMessage?: (data: any) => string;
};

export interface PeticionResponse<T = any>{
    ok: boolean,
    data: T,
    message: string,
};


/**
 * peticionAuth - función genérica para hacer peticiones HTTP a tu backend
 *
 * @param endpoint - Ruta del endpoint (por ejemplo: 'login-users')
 * @param payload - Datos del cuerpo de la petición (objeto o FormData)
 * @param options - Configuración adicional (método, headers, callbacks)
 */

export  async function peticionAuth<T = any> (
    enpoint: string, 
    payload: any = null, 
    options: PeticionOptions = {}
): Promise<PeticionResponse<T>> {

    console.log("entramos ala peticion")


    // 1.) desestruturando parametros opciones con valores por defecto
    const {
            method = 'GET', 
            headers = {}, 
            onErrorMessage, 
            onSuccessMessage, 
        } = options;


    // 2 construccion de url + enpoint
    const url = 'http://localhost:4000/gosyt/' + enpoint;

    const token = localStorage.getItem("token");
    //3 validamos si los datos enviados son FormData
    const isFormData = payload instanceof FormData;
    
    // 3.1 configuramos la peticion fecth 
    // Crear un objeto de cabeceras con tipo seguro para poder indexarlo y modificarlo
    const headersObj: Record<string, string> = {...headers};

    // 3.2 manejo de Content-Type si no es un FormData 
    if (!isFormData) {
        // para Json usual
        headersObj['Content-Type'] = 'application/json';
    }

    //3.3 si hay token lo agregamos al header
    if(token){
        headersObj["Authorization"] = `Bearer ${token}`;
    }

    const fetchOptions: RequestInit = {
        // Metodos HTTP
        method,
        
    };
    //3.4 solo agregamos headers si no es un formdata
    if(!isFormData){
        fetchOptions.headers = headersObj;
    } else if (token) {
        // si es FormData, no se ponen manulamente el contetype pero si el token
        fetchOptions.headers= {Authorization: `Bearer ${token}`}
    }

    // 4 si hay payload(datos) cuerpo  se convierte a json si no es un formdata y si es formdata se envia el cuerpo como viene express ya lo maneja solo 
    if (payload) {
        fetchOptions.body = isFormData ? payload : JSON.stringify(payload);
    }

    
    // 5 Realizamos la peticion y esperamos la respuesta 
    const res = await fetch(url, fetchOptions);
    
    // Intentar leer JSON, pero no fallar si no es JSON
    let data = null;
    try {
        data = await res.json();
        console.log("enviando data desde la  peticionAuth", data)
    } catch (err) {
      // No es JSON; crear un objeto mínimo para el manejo
        data = { message: res.statusText || 'Error', err };
    }
    if(!res.ok){
        // 8. Priorizamos el mensaje enviado desde el bakend
        const backendMessage = data?.message;
        // usamos el mensaje del backend o un por defecto.
        const errorText = backendMessage ?? onErrorMessage?.(data) ?? "Error desconocido";
        // Lanzamos un error con el texto adecuado para que lo capture el catch
        throw new Error(errorText);
    }
    const successMessage = onSuccessMessage?.(data) ?? "Operacion exitosa";
    return {ok: true, data, message: successMessage};
}