# Guía Frontend: Descarga e Integración de la Plantilla Excel

La descarga de archivos no devuelve un `json` estándar. Devuelve un `Blob` (Binary Large Object). Por lo que necesitamos adaptar nuestro cliente HTTP para manejar *Streams/Blobs*.

## 1. Adaptar el Servicio para descargar el Blob
En tu capa `src/features/employees/hooks/useUsers.ts` vamos a crear un Custom Hook (o función) que gestione la descarga.

Abre tu archivo de utilidades HTTP (`src/utils/http/request.ts`) **O** haz el `fetch` directo si es muy específico. Para mantenerlo limpio, agreguemos la lógica a `useUsers.ts`.

```typescript
import { useCallback } from 'react';
import { useAuth } from "@/contexts/AuthContexts";
import { showSuccessToast, showErrorAlert } from "@/services/alert";

// Dentro de tu hook de usuarios (useServices o useUsers)
export const useDownloadTemplate = () => {
    const { token } = useAuth(); // Necesitas el token para el fetch

    const downloadTemplate = useCallback(async () => {
        try {
            // Nota: Se hace fetch manual porque axios/fetch pre-configurado suele forzar parseo a JSON.
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/users/download-template`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) throw new Error("Error al descargar la plantilla");

            // Convertir la respuesta a Blob
            const blob = await response.blob();
            
            // Crear una URL temporal en el navegador
            const downloadUrl = window.URL.createObjectURL(blob);
            
            // Crear un enlace falso en el DOM (invisible)
            const link = document.createElement('createElement'); // Error de tipeo voluntario no, usa 'a'
            const anchor = document.createElement('a');
            anchor.href = downloadUrl;
            anchor.download = 'Plantilla_Empleados_GOSYT.xlsx';
            
            // Simular el click para descargar
            document.body.appendChild(anchor);
            anchor.click();
            
            // Limpiar la URL temporal de la memoria RAM del navegador
            anchor.remove();
            window.URL.revokeObjectURL(downloadUrl);

            showSuccessToast("Plantilla descargada con éxito");

        } catch (error) {
            console.error(error);
            showErrorAlert("Fallo en la Descarga", "Vuelve a intentarlo.");
        }
    }, [token]);

    return { downloadTemplate };
}
```

## 2. Agregar el Botón a la Interfaz
Ve a tu archivo `UploadEmployees.tsx`.
```tsx
import { useDownloadTemplate } from '@/features/employees/hooks/useUsers';

export default function UploadEmployees() {
    // ... tu lógica actual
    const { downloadTemplate } = useDownloadTemplate();

    return (
        // ... otras cosas
        <button
            onClick={downloadTemplate}
            className="flex-1 sm:flex-none sm:min-w-[200px] px-6 py-3 bg-brand-light text-brand-card font-bold rounded-xl cursor-pointer hover:bg-brand-accent transition-all shadow-lg"
        >
            Descargar Plantilla GOSYT
        </button>
    );
}
```

## Mejores Prácticas
1. **Limpieza de Blobs**: `URL.revokeObjectURL` es crítico. Si no limpias los blobs temporales, la app pesará más y más en la RAM de la computadora de tu cliente si aprieta "Descargar" muchas veces.
2. **Autorización estricta**: Aunque es solo un formato vacío, proteger el Endpoint evita posibles extracciones automatizadas (crawlers) de la arquitectura de la base de datos de tu SaaS.
