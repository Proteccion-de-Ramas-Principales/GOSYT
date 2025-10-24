// apiHelper.jsx

export async function peticionAuth (enpoint, payload = null, options = {}){

    // 1.) desestruturando parametros opciones con valores por defecto
    const {method = 'GET', headers = {}, onErrorMessage, onSuccesMessage } = options;

    // 2 construccion de url + enpoint
    const url = 'http://localhost:4000/gosyt/' + enpoint;

   
    //3 validamos si los datos enviados son FormData
    const isFormData = payload instanceof FormData;

     // 3.1 configuramos la peticion fecth 
    const fetchOptions = {
        // Metodos HTTP
        method,
        // cabeceras
        headers:{
            ...headers
        },
    };
    
    // 3.2 manejo de Content-Type si no es un FormData 
    if(!isFormData){
        // para Json usual
        fetchOptions.headers['Content-Type'] = 'application/json';
    }

    // 4 si hay payload(datos) se convierte a JSON si no es un formData y se pasa al  cuerpo de la peticion
    if(payload){
        fetchOptions.body = isFormData ? payload :  JSON.stringify(payload);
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

        // 7 validacion si la respuesta fue no ok 
        
        if(!res.ok){
            // 8. Priorizamos el mensaje enviado desde el bakend
            const backendMessage = data?.message;
            // usamos el mensaje del backend o un por defecto.
            const errorText = backendMessage ?? onErrorMessage?.(data) ?? "Error desconocido";
            // Lanzamos un error con el texto adecuado para que lo capture el catch
            throw new Error(errorText);
        }
        const SuccesMessage = onSuccesMessage?.(data) ?? "Operacion exitosa"
        return {ok: true, data, message: SuccesMessage}

}