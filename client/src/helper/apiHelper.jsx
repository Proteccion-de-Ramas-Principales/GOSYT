// apiHelper.jsx

export async function peticion (enpoint, payload=null, options={}){

    // 1.) desestruturando opciones con valores por defecto
    const {method = 'GET', headers = {}, onErrorMessage, onSuccesMessage } = options;

    // 2 construccion de url + enpoint
    const url = 'http://localhost:4000/usuario/' + enpoint;

    // 3 configuramos la peticion fecth 

    const fetchOptions = {
        // Metodos HTTP
        method,
        // cabeceras
        headers:{
            "Content-Type":"application/json",
            ...headers
        },
    };

    // 4 si hay payload(datos) se convierte a JSON y se pasa al  cuerpo de la peticion
    if(payload){
        fetchOptions.body = JSON.stringify(payload);
    }

    
        // 5 Realizamos la peticion y esperamos la respuesta 
        const res = await fetch(url, fetchOptions);
        // 6 Intentamos parsear el cuerpo de la repuesta a Json
        const data = await res.json();

        // 7 validacion si la respuesta fue no ok 
    try {
        
        if(!res.ok){
            // 8. Permitimos personalizar el mensaje de error desde el componente
            // - si se proporcionó onErrorMessage, lo usamos para derivar un texto a partir de la data
            // - si no, usamos data.message o un texto por defecto
            const errorText = onErrorMessage?.(data) ?? data?.message ?? "Error desconocido";
            throw new Error(errorText);
        }
        return {ok: true, data, message: onSuccesMessage?.(data) ?? "operacion exitosa"}

        
    } catch (err) {

        return err
    }    
        
}