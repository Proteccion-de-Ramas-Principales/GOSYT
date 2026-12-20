# 🚀 Guía de Pruebas de la Demo MVP — GOSYT

> **Público Objetivo:** Ingenieros, jefes de mantenimiento, directores de operaciones y evaluadores.  
> **Objetivo:** Probar paso a paso el producto mínimo viable (MVP) de GOSYT, verificando el flujo completo de gestión de órdenes de trabajo, roles y asignaciones.

---

## 1. Requisitos Previos y Cómo Levantar la Demo

### Opción A: Con Docker (Recomendada)

1. Clona el repositorio y asegúrate de tener Docker y Docker Compose instalados:
   ```bash
   git clone https://github.com/Proteccion-de-Ramas-Principales/GOSYT.git
   cd GOSYT
   ```
2. Asegúrate de tener los archivos `.env` configurados en `backend/` y `frontend/` (puedes tomar como base los `.env.example`).
3. Levanta los servicios:
   ```bash
   docker compose -f docker-compose.dev.yml up -d
   ```
4. Acceso en el navegador:
   - **Frontend:** [http://localhost:5173](http://localhost:5173)
   - **Backend API:** [http://localhost:4000](http://localhost:4000)

### Opción B: Ejecución Local sin Docker (con Postgres y Mongo locales)

1. En la terminal del Backend:
   ```bash
   cd backend
   pnpm install
   pnpm run dev
   ```
2. En la terminal del Frontend:
   ```bash
   cd frontend
   pnpm install
   pnpm run dev
   ```

---

## 2. Cuentas de Demostración Disponibles

Al iniciar el backend con PostgreSQL, las semillas (`demo.seed.ts`) generan datos de prueba para experimentar con diferentes roles:

| Rol | Correo Electrónico | Contraseña | ¿Qué puede hacer en la plataforma? |
|---|---|---|---|
| **Owner / Jefe** | `demo@gosyt.com` | *(Password de seed o registro)* | Control total: Crear órdenes, asignar técnicos, ver métricas, ver todas las órdenes de la empresa. |
| **Supervisor** | `supervisor@gosyt.com` | *(Password configurado)* | Supervisar órdenes, asignar y cambiar estados. |
| **Técnico** | `tecnico@gosyt.com` | *(Password configurado)* | Solo ve sus órdenes asignadas en vista simplificada; puede actualizar estados (`en_progreso`, `completada`). |

> 💡 **Nota:** También puedes crear una nueva cuenta empresarial desde la página de inicio seleccionando **"Comenzar Demo Gratuita (20 días)"**. Esto creará automáticamente tu propia empresa aislada en PostgreSQL.

---

## 3. Guía Paso a Paso para Probar la Demo

### Paso 1: Inicio de Sesión y Verificación de Empresa
1. Ingresa a [http://localhost:5173/login](http://localhost:5173/login).
2. Inicia sesión con las credenciales de **Owner**.
3. Verifica que el encabezado muestre tu perfil, nombre de empresa y estado de la suscripción (Demo Activa).

### Paso 2: Exploración del Dashboard de Órdenes (Escritorio)
1. Navega a **Órdenes de Trabajo** (`/dashboard/orders`).
2. Observa el encabezado con las **Tarjetas de Resumen**: Total de Órdenes, Pendientes, En Progreso y Completadas.
3. Prueba el **Buscador**: Escribe palabras clave y verifica que la tabla filtre instantáneamente sin recargar la página.
4. Prueba los **Chips de Filtro**: Filtra por prioridad (`Alta`, `Media`, `Baja`) o estado (`Pendiente`, `En progreso`, `Completada`).

### Paso 3: Prueba de Vista Móvil / Tablet (Responsive)
1. Abre las herramientas de desarrollador (`F12` en Chrome) y activa el modo dispositivo (390px - iPhone 12 o 360px - Android).
2. Verifica que:
   - La tabla se transforme automáticamente en **Tarjetas Móviles Legibles**.
   - El menú lateral se oculte y aparezca el botón de hamburguesa que despliega el **Menú Lateral (Drawer)**.
   - Los filtros sean cómodos para tocar con el dedo.
   - Las acciones de la orden estén disponibles en el botón de tres puntos.

### Paso 4: Creación de una Nueva Orden de Trabajo
1. Haz clic en el botón **"+ Nueva Orden"** (en desktop o el botón flotante en móvil).
2. Completa los campos:
   - **Título:** Ej. *"Mantenimiento correctivo de compresor secundario"*.
   - **Descripción:** Ej. *"Se detecta fuga de presión en válvula check y ruido anormal en rodamiento."*
   - **Prioridad:** Alta.
   - **Fecha Límite:** Selecciona una fecha futura.
   - **Técnicos:** Selecciona uno o más técnicos disponibles de tu empresa.
3. Guarda la orden y confirma que aparezca en el listado con su número generado automáticamente (`ORD-AAAA-####`).

### Paso 5: Cambio de Estado y Asignación
1. En la fila de la orden creada, haz clic en las acciones (o menú de opciones).
2. Selecciona **"Cambiar Estado"** a `En Progreso`.
3. Observa cómo el badge cambia visualmente a color azul turquesa.
4. Abre la orden para ver su **Ventana de Detalle** con los participantes asignados y fechas límite.

---

## 4. Estado de los Módulos en la Demo

| Módulo | Estado en la Demo | Qué esperar |
|---|---|---|
| **Registro y Autenticación** | ✅ 100% Funcional | Tokens JWT, aislamiento multiempresa por empresa. |
| **Suscripción y Planes** | ✅ 100% Funcional | Contador de demo de 20 días, pasarela Stripe. |
| **Gestión de Empleados** | ✅ 100% Funcional | Lista de técnicos, subida de avatar, carga desde Excel. |
| **Órdenes de Trabajo** | ✅ 100% Funcional | Creación, asignación múltiple, cambio de estado, responsive. |
| **Chat por Orden** | 🟡 En integración | Modelo listo en Mongo; interfaz habilitada mediante feature flag. |
| **Evidencias Fotográficas** | 🟡 En integración | Servicio Cloudinary activo; vista de galería en construcción. |
| **Materiales y Costos** | ⏳ Próxima fase | En planificación bajo las fases `MVP-F8` y `MVP-F9`. |
| **Registro de Asistencia** | ⏳ Próxima fase | En planificación bajo la fase `MVP-F10`. |

---

## 5. Cómo Reportar Observaciones y Errores

Si encuentras algún comportamiento inesperado durante la prueba:
1. Toma una captura de pantalla del error o comportamiento.
2. Abre la consola del navegador (`F12` → pestaña *Console*) y copia cualquier mensaje en color rojo.
3. Registra el issue indicando:
   - Rol con el que estabas conectado.
   - Dispositivo o resolución de pantalla (ej. Escritorio 1440px o Móvil 390px).
   - Pasos exactos para reproducir el fallo.
