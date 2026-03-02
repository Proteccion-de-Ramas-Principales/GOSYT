
export interface RequestOptions {
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    headers?: Record<string, string>;
    onErrorMessage?: (data: any) => string;
    onSuccessMessage?: (data: any) => string;
};

export interface PeticionResponse<T = any> {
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

export async function request<T = any>(
    enpoint: string,
    payload: any = null,
    options: RequestOptions
): Promise<PeticionResponse<T>> {

    console.log("entramos ala peticion Request")
    // 1 Desestruturando parametros opciones con valores por defecto
    const {
        method = 'GET',
        headers = {},
        onErrorMessage,
        onSuccessMessage,
    } = options;
    // 2 Construccion de url + enpoint y obtener token 
    const API_URL = import.meta.env.VITE_API_URL_DEV ? import.meta.env.VITE_API_URL_DEV : import.meta.env.VITE_API_URL;
    const url = `${API_URL}/gosyt/${enpoint}`;
    const token = localStorage.getItem("token");

    //3 Validamos si los datos enviados son FormData
    const isFormData = payload instanceof FormData;
    // 3.1 Configuramos la peticion fecth 
    // Crear un objeto de cabeceras con tipo seguro para poder indexarlo y modificarlo
    const headersObj: Record<string, string> = { ...headers };
    // 3.2 Manejo de Content-Type si no es un FormData 
    if (!isFormData) headersObj['Content-Type'] = 'application/json'; // para Json usual
    if (token) headersObj["Authorization"] = `Bearer ${token}`;  // si hay token lo agregamos al header
    //3.3 Creacion de fetchoption
    const fetchOptions: RequestInit = {
        // Metodos HTTP
        method,
    };
    //3.4 solo agregamos headers si no es un formdata
    if (!isFormData) {
        fetchOptions.headers = headersObj;
    } else if (token) {
        // si es FormData, no se ponen manulamente el contetype pero si el token
        fetchOptions.headers = { Authorization: `Bearer ${token}` }
    }

    // 4 si hay payload(datos) solo se agrega body si el metodo lo permite no en 
    const canHaveBody = !['GET', 'HEAD'].includes(method.toUpperCase());
    if (canHaveBody && payload) {
        fetchOptions.body = isFormData ? payload : JSON.stringify(payload)
    }

    // 5 Realizamos la peticion y esperamos la respuesta


    const res = await fetch(url, fetchOptions);

    // Intentar leer JSON, pero no fallar si no es JSON
    let data = null;
    try {
        data = await res.json();
        console.log("enviando data desde la  peticionAuth", data)
    } catch (err: any) {
        // No es JSON; crear un objeto mínimo para el manejo
        data = { message: res.statusText || 'Error', err };
    }
    if (!res.ok) {
        // 8. Priorizamos el mensaje enviado desde el backend
        const backendMessage = data?.message;
        // usamos el mensaje del backend o un por defecto.
        const errorText = backendMessage ?? onErrorMessage?.(data) ?? "Error desconocido";
        // Lanzamos un error con el texto adecuado para que lo capture el catch
        throw new Error(errorText);
    }

    const successMessage = onSuccessMessage?.(data) ?? "Operacion exitosa";
    return { ok: true, data, message: successMessage };

}

// Export alias for backward compatibility
export { request as peticionAuth };