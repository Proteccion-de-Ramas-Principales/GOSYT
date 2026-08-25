# Uso de infraestructura con CDN para recursos estáticos

## 🧠 Conceptos y Explicación Profunda
Un **CDN (Content Delivery Network)** es una red global de servidores diseñados exclusivamente para despachar archivos estáticos (`.jpg`, `.mp4`, `.js`, `.css`) a la velocidad de la luz.
Sin un CDN, si tu backend de GOSYT está alojado en un servidor de AWS en Ohio (USA) y un cliente desde Argentina intenta cargar su foto de perfil de 2MB, los datos deben viajar por cables submarinos a través de todo el continente. Latencia: ~300ms a 600ms.
**Con CDN (ej. CloudFront o Cloudflare):** La foto se guarda en el servidor de Ohio, pero el CDN hace una caché (copia) en un "Nodo Edge" en Buenos Aires. Cuando el cliente argentino pide la foto, el nodo de Buenos Aires se la entrega. Latencia: ~20ms.

## 🚫 El problema (Lo que NO debes hacer)
```typescript
// ❌ Backend alojando archivos (Anti-patrón de escalamiento)
import express from 'express';
const app = express();

// Usar Node.js para despachar fotos de usuarios bloqueará el Event Loop de Node 
// restándole CPU valiosa que debería usarse para responder a la Base de Datos.
app.use('/static/fotos', express.static('uploads_locales'));

// En base de datos, guardar URLs absolutas amarradas a tu dominio de API
// ej: "https://api.mi-startup.com/static/fotos/juan.jpg"
```

## ✅ La solución y Ejemplos Prácticos (GOSYT)

### Arquitectura Correcta
1. El backend (Node.js) recibe la imagen de perfil subida por el usuario.
2. El backend sube la imagen a un Bucket (Almacenamiento) como S3 de AWS.
3. El frontend JAMÁS lee la imagen desde el backend, sino desde una URL de CDN configurada sobre ese Bucket.

### Implementación en Código

```typescript
// 1. En la Base de Datos, guardar rutas relativas o variables, JAMÁS el dominio completo
// ✅ Bien: "avatars/123.webp"
// ❌ Mal: "https://mi-backend.com/avatars/123.webp"

// 2. En el Frontend (React) / Función Utilizaria
// centralizamos la generación de URLs

// src/utils/assetUrl.ts
export const getCdnUrl = (path: string) => {
  // En producción apuntará a Cloudfront/Cloudflare (ej. https://cdn.gosyt.com)
  // En desarrollo apuntará a localhost o al servidor de staging
  const baseUrl = import.meta.env.VITE_CDN_BASE_URL || 'http://localhost:3000/public';
  
  // Evitar doble barras (//) si el path ya trae una
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  
  return `${baseUrl}/${cleanPath}`;
};

// Uso en un componente React:
// <img src={getCdnUrl(user.avatarPath)} alt="Perfil" />
```

## 🚀 Playbook: Cómo aplicarlo en futuras features
Imagina que te piden añadir una función de **"Adjuntar Documentos PDF a los Leads"**.
1. **Configura la carga:** Tu backend recibirá el PDF y lo guardará en tu Storage S3 (o disco local si están en fase muy temprana, pero preparado para migrar).
2. **Guarda el path, no el link:** En la colección de Mongoose, guardas `path: "leads/docs/contrato.pdf"`. No guardas `https://...`. Esto es vital por si en 2 años decides cambiar de AWS a Google Cloud, no tendrás que actualizar millones de registros en la DB.
3. **Pinta en pantalla:** En el componente frontend, pasas el `path` por tu función `getCdnUrl(path)` para renderizar el botón de "Descargar PDF".
4. **Cloudflare:** Si tienes todo tu frontend en Vercel, no te preocupes, ya está en un CDN. Si alojas cosas tú mismo, pon un proxy de Cloudflare (activar la nube naranja en el DNS) frente a tu dominio estático.

## ✅ Checklist de validación final
- [ ] La base de datos no contiene dominios de servidores "hardcodeados" en las rutas de los archivos (solo contiene llaves o rutas relativas).
- [ ] Las imágenes y recursos pesados están siendo despachados a través de un subdominio especializado (ej. `assets.gosyt.com` apuntando a un CDN) y no golpeando al servidor de Express (`/api`).
- [ ] Los recursos estáticos que rara vez cambian se envían con una cabecera de caché larga (`Cache-Control: public, max-age=31536000, immutable`).
