# Fase 6D: Plantillas Excel Dinámicas para Registro Masivo

## Resumen del Requerimiento
Actualmente el usuario carga un excel para crear empleados. Pero, ¿cómo sabe bajo qué formato exacto está construido? GOSYT necesita proveer:
1. Una plantilla "Oficial de GOSYT".
2. Soporte al formato "Propio de la Empresa" (Mapeo de Columnas).

## Paso a Paso Implementación

### Backend (Node.js)
1. **Instalar `exceljs`**: Excelente librería para generar y parsear Excel directamente desde Streams. No usa mucha memoria.
2. **Endpoint `GET /api/users/download-template`**:
    - Crea un libro de Excel en memoria.
    - Genera columnas obligatorias: `firstName`, `firstLastName`, `email`, `role`, `identificacion`, etc.
    - Opcional: Bloquear celdas, añadir tooltips enseñando qué es cada campo para evitar problemas de usuario.
    - Responde con Header `Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`.

### Frontend (React / Tailwind)
En tu componente actual `UploadEmployees.tsx`:
1. **Botón de Descarga**:
    - Usa React `fetch` hacia tu nuevo endpoint GET.
    - Con la respuesta convertida a un `Blob`, crea una URL temporal y usa un tag `<a>` dinámico para descargar el `.xlsx`.
2. **Flexibilidad en el Carga**:
    - Si la empresa sube un Excel con columnas diferentes (EJ: `Nombre Completo` en vez de `firstName`), en React puedes extraer los "headers" del excel (usando la librería `xlsx`) de la fila 1 y abrir un **Modal de Mapeo de Columnas**, conectando el Excel original a la nomenclatura requerida por tu Base de Datos.

## TODOs
- [ ] Crear el endpoint Backend que retorne el *Buffer* de `exceljs`.
- [ ] Conectar el endpoint en un botón en `UploadEmployees.tsx`.
- [ ] (Opcional Avanzado) Crear UI para mapeo de columnas si el Excel no cumple con el formato cerrado.
