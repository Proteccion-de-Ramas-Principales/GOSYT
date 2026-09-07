# Caché y control de cuotas en llamadas a APIs externas

## 🧠 Conceptos y Explicación Profunda
Llamar a una API externa (como Stripe, pasarelas de pago, APIs geográficas, etc.) es la operación más lenta que puede hacer un servidor web. Involucra negociación de DNS, Handshake TLS/SSL, latencia de red, tiempo de procesamiento del tercero, y latencia de vuelta. Puede sumar desde 300ms hasta varios segundos.
Si mil usuarios cargan su Dashboard y ese Dashboard incluye "Tipos de cambio actuales", golpearás la API de cambio de monedas 1000 veces. Esto agota tu cuota mensual (Rate Limits), cuesta dinero extra e introduce lentitud.
**Caché en Memoria:** Guardas el resultado de la primera llamada en una "caja de RAM" con un cronómetro (TTL - Time to Live). Las siguientes 999 peticiones sacan el dato de la caja en 1 milisegundo.

## 🚫 El problema (Lo que NO debes hacer)
```typescript
// ❌ Retrasando a todos los usuarios
export const getDashboardData = async (req, res) => {
  // Cada usuario que entra a la app hace esta petición. 
  // ¡La API externa colapsará y nos bloqueará por exceso de tráfico!
  const weatherResponse = await axios.get('https://api.weather.com/...');
  
  res.json({ weather: weatherResponse.data, ...otrosDatos });
};
```

## ✅ La solución y Ejemplos Prácticos (GOSYT)
Usaremos `node-cache`, que vive en la RAM del propio hilo de Node.js. Es rapidísimo. (Para escalar múltiples contenedores Docker horizontalmente, la evolución natural de esto es usar **Redis**).

### Implementación robusta con Fallbacks
```typescript
// src/utils/cache.util.ts
import NodeCache from 'node-cache';
// stdTTL: 1800 (30 minutos por defecto), checkperiod: elimina cosas viejas cada 10 mins
export const apiCache = new NodeCache({ stdTTL: 1800, checkperiod: 600 }); 

// src/services/externalApi.service.ts
import { apiCache } from '../utils/cache.util';
import axios from 'axios';

export const getCountryTaxRates = async (countryCode: string) => {
  const cacheKey = `tax_rates_${countryCode}`; // Clave única por país
  
  // 1. Buscamos en el cajón de RAM
  const cachedRates = apiCache.get(cacheKey);
  if (cachedRates) {
    console.debug(`⚡ Caché HIT para impuestos de ${countryCode}`);
    return cachedRates;
  }

  try {
    console.debug(`🐢 Caché MISS. Consultando API gubernamental de impuestos...`);
    const response = await axios.get(`https://api.tax.gov/rates/${countryCode}`);
    const data = response.data;

    // 2. Guardamos en el cajón para los próximos. 
    // Los impuestos no cambian cada hora, podemos poner TTL de 24 horas (86400 segs)
    apiCache.set(cacheKey, data, 86400);

    return data;
  } catch (error) {
    // Manejo de caídas del tercero
    console.error("La API externa falló");
    throw new Error("No se pudieron obtener las tasas de impuestos en este momento");
  }
};
```

## 🚀 Playbook: Cómo aplicarlo en futuras features
Imagina que te piden integrar la API de GitHub para mostrar los últimos 3 "Commits" públicos de un proyecto en el panel.
1. **Analiza la volatilidad:** ¿Es crítico que un commit de hace 5 segundos aparezca inmediatamente? No, un retraso de 10 minutos es aceptable.
2. **Define la Clave (Cache Key):** Será dinámica, ej: `github_commits_${repoId}`.
3. **Crea el Wrapper:** Envuelve la llamada de Axios a GitHub dentro de la validación `if (apiCache.get(key)) return ...`.
4. **Define el TTL:** Estableces 600 segundos (10 minutos) en el `apiCache.set(key, data, 600)`.
5. **Resultado:** Si 500 personas entran en esos 10 minutos, GitHub solo registra **1** llamada a su API.

## ✅ Checklist de validación final
- [ ] ¿El TTL es adecuado? (Datos críticos como pagos: no se cachean. Datos estáticos como listas de países: caché de 30 días).
- [ ] ¿Las Cache Keys son únicas y dinámicas? (Ej: `rates_AR` no debe pisar la info de `rates_US`).
- [ ] En caso de fallo de la API externa (Status 500), ¿me aseguré de NO guardar ese "Error" en el caché, para que el próximo intento vuelva a probar suerte?
