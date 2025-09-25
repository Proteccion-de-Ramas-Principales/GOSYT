// apiHelper.jsx

export async function peticion (enpoint, payload=null, options={}){

    // 1.) desestruturando parametro opciones con valores por defecto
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

         // Intentar leer JSON, pero no fallar si no es JSON
        let data = null;
        try {
            data = await res.json();
        } catch (err) {
          // No es JSON; crear un objeto mínimo para el manejo
            data = { message: res.statusText || 'Error', err };
        }

        // 7 validacion si la respuesta fue no ok 
        
        if(!res.ok){
            // 8. Priorizamos el mensaje enviado desde el bakend
            const backendMessage = data?.message;
            // Permitimos personalizar desde el caller, si quiere, pero si no proporcionas,
            // usamos el mensaje del backend o un por defecto.
            const errorText = backendMessage ?? onErrorMessage?.(data) ?? "Error desconocido";
            // Lanzamos un error con el texto adecuado para que lo capture el catch
            throw new Error(errorText);
        }
        const SuccesMessage = onSuccesMessage?.(data) ?? "Operacion exitosa"
        return {ok: true, data, message: SuccesMessage}

}