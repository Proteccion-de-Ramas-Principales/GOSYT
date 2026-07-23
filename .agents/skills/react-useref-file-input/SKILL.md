---
name: react-useref-file-input
description: Patrón recomendado para resetear el valor de un input type="file" en React usando useRef.
---

# ⚛️ React `useRef`: Reseteo de Inputs de Archivos

## El Problema Clásico del `type="file"`
En HTML nativo, un input de archivo guarda en su estado interno el archivo seleccionado. Si un usuario selecciona `datos.xlsx`, cierra el modal, y luego intenta seleccionar `datos.xlsx` **de nuevo**, el evento `onChange` de React **no se dispara**. Esto ocurre porque el navegador compara el archivo nuevo con el archivo en memoria, nota que son el mismo, y asume que no hubo un "cambio" (Change).

## La Solución: Ref(erencias) Directas al DOM
Para solucionar esto de la manera más limpia y "React-way", usamos el hook `useRef` para obtener una referencia directa al elemento `<input>` real del navegador, lo que nos permite vaciar su memoria (`value = ""`) manualmente cuando queramos.

### 📝 Implementación Paso a Paso

1. **Importar y Crear la Referencia:**
```tsx
import React, { useState, useRef } from "react";

export default function MiComponente() {
    const [file, setFile] = useState<File | null>(null);
    
    // Creamos la referencia tipada para un Input HTML
    const fileInputRef = useRef<HTMLInputElement>(null);
```

2. **Atar la Referencia al Input JSX:**
Se usa la prop especial `ref` en el input escondido.
```tsx
<input 
    type="file" 
    ref={fileInputRef} // <-- Aquí se enlaza
    onChange={(e) => setFile(e.target.files?.[0] || null)} 
    className="hidden" 
/>
```

3. **La Función de Reseteo (Limpieza del Input):**
Se crea una función (por ejemplo `handleCancel` o se incluye tras un éxito de llamada a la API) que limpie ambos estados: el de React y el del HTML.
```tsx
const clearSelection = () => {
    // 1. Limpiamos el estado de la UI (React)
    setFile(null); 
    
    // 2. Limpiamos la memoria del Input HTML nativo
    if (fileInputRef.current) {
        fileInputRef.current.value = ""; 
    }
}
```

### 💡 Casos de Uso
Siempre llama a tu función de limpieza (`clearSelection`) en estos casos:
- Cuando el usuario hace clic en el botón de **"Cerrar"** o **"Cancelar"** el modal de previsualización.
- Inmediatamente **después de que el archivo se ha subido exitosamente** al servidor, para que el usuario pueda subir otro archivo si lo desea.
