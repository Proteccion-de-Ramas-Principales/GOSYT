# Optimización, compresión y formatos modernos de imágenes

## 🧠 Conceptos y Explicación Profunda
Las imágenes JPG y PNG convencionales contienen metadatos innecesarios y algoritmos de compresión anticuados. Hoy, los navegadores soportan **WebP** y **AVIF**. Estos formatos reducen el peso de un archivo a la mitad sin que el ojo humano note diferencia.
El impacto en Web Core Vitals (LCP - Largest Contentful Paint) es gigantesco. Si una App de e-commerce tarda 3 segundos extra en cargar la foto principal por culpa del peso, pierde hasta un 20% de conversiones.
Además, procesar imágenes localmente antes de pasarlas a S3 te ahorra miles de dólares en costos de almacenamiento (alojar 100GB vs 20GB).

## 🚫 El problema (Lo que NO debes hacer)
```typescript
// ❌ Guardar lo que el usuario envía directamente
import multer from 'multer';
const upload = multer({ dest: 'uploads/' });

// Si el usuario sube un PNG de cámara réflex de 12MB (6000x4000px), 
// guardas y sirves ese monstruo a otros usuarios que lo verán en celulares de 300px.
app.post('/upload', upload.single('avatar'), (req, res) => {
  res.send('Foto guardada tal cual');
});
```

## ✅ La solución y Ejemplos Prácticos (GOSYT)
Usaremos **Multer** (para interceptar el multipart/form-data) pero lo guardaremos temporalmente en RAM (`memoryStorage`), para que **Sharp** (librería de C++) tome la imagen, le quite metadatos EXIF, la reduzca de tamaño físico, la pase a WebP y recién ahí guardarla/subirla.

### Node.js Backend con Sharp

```typescript
// src/middlewares/imageUpload.ts
import multer from 'multer';
import sharp from 'sharp';
import fs from 'fs/promises';
import path from 'path';

// 1. Configurar Multer para RAM con LÍMITE DE PROTECCIÓN (5MB)
const storage = multer.memoryStorage();
export const uploadMiddleware = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB máximo en crudo
  fileFilter: (req, file, cb) => {
    // Validar que sea realmente imagen
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Solo se permiten imágenes'));
  }
});

// src/controllers/upload.controller.ts
export const uploadCompanyLogo = async (req: Request, res: Response) => {
  if (!req.file) return res.status(400).json({ error: 'Archivo requerido' });

  try {
    const filename = `logo-${Date.now()}.webp`;
    const outputPath = path.join(__dirname, '../../public/uploads', filename);

    // 2. Procesamiento con Sharp
    await sharp(req.file.buffer)
      .resize({ 
        width: 400, // Nadie necesita un logo de más de 400px en la app
        withoutEnlargement: true // Si suben algo más chico, no lo agrande y pixele
      })
      .webp({ quality: 80 }) // Compresión agresiva pero sin pérdida visual
      .toFile(outputPath);
      // Nota: Si usas AWS S3, aquí reemplazarías .toFile() por .toBuffer() y lo mandarías al SDK de AWS.

    res.json({ url: `/uploads/${filename}` });
  } catch (error) {
    res.status(500).json({ error: 'Error procesando imagen' });
  }
};
```

## 🚀 Playbook: Cómo aplicarlo en futuras features
Supongamos que en 3 meses te piden añadir una función para que los usuarios suban **"Fotos de Comprobantes de Pago"**.
1. **Analiza el caso de uso:** Un comprobante necesita ser legible. Un `resize` ancho de 800px o 1000px es ideal (no 4000px, pero tampoco 200px porque no se leerán los números).
2. **Crea el endpoint:** Reutiliza el middleware `uploadMiddleware` (que ya protege contra archivos gigantes >5MB y .exes maliciosos).
3. **Ajusta Sharp para la feature:** Configura `sharp().resize(1000).webp({ quality: 85 })`.
4. **Implementa en Frontend:** Asegúrate de que el frontend tenga un atributo `accept="image/*"` en el `<input type="file">` para guiar al usuario.

## ✅ Checklist de validación final
- [ ] Toda subida de archivos pasa por un límite de peso (`fileSize`) en el servidor. El límite del frontend es fácil de evadir.
- [ ] La imagen final se guarda con extensión `.webp` independientemente de si el usuario subió PNG o JPG.
- [ ] ¿Hay un `resize` configurado para evitar guardar fondos de pantalla 4K cuando solo se necesita un recuadro pequeño?
