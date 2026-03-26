# Peticiones API y Consumo HTTP en Móvil

A diferencia del navegador web, la aplicación móvil tiene restricciones asíncronas con el sistema de CORS y el Entorno de Variables.

## 1. CORS vs Web Fetch
Las apps móviles **no tienen CORS**, lo que significa que el backend SIEMPRE los aceptará y jamás te devolverá el famoso "Preflight Cross Origin Error". Tu backend Node.js en AWS responderá velozmente a Fetch.

## 2. API Client (Versión Mobile)
Podrás copiar el `request.ts` (API Executor) que diseñé para GOSYT, sin embargo, en vez de recuperar el Token desde `auth-storage` tradicional (localStorage), debes usar asincronía obligatoria.

```typescript
import * as SecureStore from 'expo-secure-store';

export async function peticionAuth(endpoint: string, payload: any = null, config: RequestConfig = {}) {
    const { method = 'GET' } = config;
    
    // ATENCIÓN: Recuperar el token en móvil es Asíncrono obligatoriamente
    const token = await SecureStore.getItemAsync('authToken');

    // IMPORTANTE: En móvil "localhost" no significa nada.
    // Deberías usar tu IP interna del Wi-Fi en desarrollo, ej: 192.168.1.5
    // O usar la URL definitiva de Render / Coolify en producción.
    const BASE_URL = process.env.EXPO_PUBLIC_API_URL; 

    const requestOptions: RequestInit = {
        method,
        headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` })
        }
    };

    if (payload && typeof payload === 'object' && !(payload instanceof FormData)) {
         requestOptions.body = JSON.stringify(payload);
    } else if (payload instanceof FormData) {
         requestOptions.body = payload;
         delete (requestOptions.headers as Record<string, string>)['Content-Type'];
    }

    try {
        const response = await fetch(`${BASE_URL}/api/${endpoint}`, requestOptions);
        const data = await response.json();
        
        if (!response.ok) {
            // Manejar error y desloguear si es 401
            if(response.status === 401) {
                await SecureStore.deleteItemAsync('authToken');
                // Despachar evento para que Expo Router envíe a Login
            }
            throw new Error(data.message || 'Error Inesperado en Servidor');
        }
        return { ok: true, data };
    } catch (e) {
        throw e;
    }
}
```

## 3. WebSockets Móviles (Socket.io-client)
Igual que el Web, simplemente instala `socket.io-client` nativo. Sin embargo, en Móvil, las pantallas y los Websockets compiten mucho por la atención en Segundo Plano.

**Práctica Óptima:**
Para el contexto del "Chat de un Ticket/Orden", el Socket **debe apagarse** (`socket.disconnect()`) cuando el usuario cierra la aplicación y va a ver otras redes sociales, de lo contrario Node.js seguirá gastando RAM en enviar data y gastará megas a los datos móviles del usuario.

En su lugar, los Push Notifications del SO (`expo-notifications`) se encargan de avisar cuando le hablan, e instancian (Despiertan) al socket cuando la persona entra a la app del todo.
