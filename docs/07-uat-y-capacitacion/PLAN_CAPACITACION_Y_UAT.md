# DOCUMENTO TÉCNICO: PLAN DE CAPACITACIÓN Y ACEPTACIÓN DEL CLIENTE
**Proyecto:** GOSYT — Gestión de Órdenes de Servicio y Trabajos  
**Autor:** Dabinson Stiven Felix Alvis  
**Fecha:** 19 de noviembre de 2026  

---

## SECCIÓN 1: PLAN DE CAPACITACIÓN DEL SOFTWARE

### 1.1 Objetivo General y Específicos

#### Objetivo General
Capacitar integralmente a los usuarios administrativos, supervisores, personal técnico en terreno y administradores de plataforma en la operación eficiente de **GOSYT — Gestión de Órdenes de Servicio y Trabajos**, garantizando la adopción correcta de sus flujos operativos, el cumplimiento de las reglas de negocio multiempresa y el aprovechamiento de sus herramientas en tiempo real para la gestión de órdenes de trabajo.

#### Objetivos Específicos
- Habilitar a los administradores de plataforma (`superadmin`) en la gestión del embudo de solicitudes de demostración, aprobación mediante *Magic Link*, rechazo justificado y depuración de leads verificados.
- Instruir a los propietarios de empresa (`owner`) y jefes operativos (`jefe`) en la gestión del ciclo completo de órdenes de trabajo (`ORD-YYYY-XXXX`), asignación múltiple de técnicos, designación de líderes de cuadrilla y control de semáforos SLA.
- Capacitar al personal administrativo (`owner` y `jefe`) en el registro individual y carga masiva de empleados mediante plantilla CSV/Excel respetando los topes de usuarios del plan contratado.
- Formar al rol `owner` en la administración de suscripciones, mejora de planes y consulta del historial de transacciones procesadas mediante Stripe Checkout.
- Entrenar a los técnicos en terreno (`tecnico`) en la consulta de sus órdenes asignadas, actualización de estados según la regla de liderazgo, uso del chat en vivo por orden y gestión de notificaciones y perfil personal.

---

### 1.2 Público Objetivo (Segmentado por Roles)

El programa de formación se segmenta estrictamente según los roles reales implementados en la base de datos de **GOSYT** (`UserPg`), alineándolos con sus responsabilidades organizacionales:

| Nivel Organizacional | Rol Real en GOSYT | Perfil de Participante | Funciones Principales en el Sistema | Prerrequisitos |
|---|---|---|---|---|
| **Administración de Plataforma (SaaS)** | `superadmin` | Administrador global de GOSYT | Revisión en tiempo real de leads verificados por OTP, aprobación con envío de *Magic Link* (vigencia 60 min), rechazo con motivo obligatorio y eliminación de leads no registrados. | Conocimientos básicos de administración SaaS y acceso a cuenta `superadmin`. |
| **Nivel Directivo / Administrativo** | `owner` | Dueño de empresa, Gerente de Operaciones o Administrador de Cuenta | Activación de cuenta demo (20 días), creación individual y masiva de personal, asignación de roles (`jefe`/`tecnico`), gestión total de órdenes, mejora de planes y pagos en Stripe, consulta de facturación y baja lógica de empleados. | Manejo básico de navegador web, hojas de cálculo (`.xlsx`/`.csv`) y medios de pago digitales (Stripe). |
| **Nivel de Supervisión Operativa** | `jefe` *(autorizado como `supervisor`)* | Jefe de Mantenimiento, Coordinador Técnico o Supervisor de Obra | Carga masiva de personal, consulta de directorio, creación y eliminación de órdenes de trabajo, asignación de técnicos y líderes de orden, reapertura/cancelación de órdenes, chat en vivo y seguimiento de suscripción. | Conocimiento del flujo operativo de órdenes de servicio de la empresa y manejo de navegador web. |
| **Nivel Operativo en Terreno** | `tecnico` | Técnico de campo, Ingeniero de servicio o Líder de cuadrilla | Consulta exclusiva de sus órdenes asignadas, inicio de ejecución (`en_progreso`), cierre como `completada` (exclusivo si es Líder de Orden), comunicación en Chat en Vivo, atención de notificaciones y edición de su propio perfil/avatar. | Manejo básico de teléfono inteligente o computadora con acceso a internet y correo electrónico activo. |

---

### 1.3 Contenidos de Formación por Módulo

Los contenidos cubren exclusivamente los módulos funcionales construidos y operativos en la versión actual del sistema:

#### Módulo 1: Landing Pública, Captación de Leads y Activación Demo
- **Pantallas:** Página principal (`/`), Modal `"Solicitar Acceso"`, Modal `"Verifica tu correo electrónico"`, Activación `"Activa tu Demo"` (`/plan-demo?token=...`).
- **Contenidos y tareas:**
  - Revisión de planes comerciales en la landing (`Emprendedor $20/mes`, `Profesional $60/mes`, `Empresas $110/mes`).
  - Diligenciamiento del formulario de solicitud de acceso (`name`, `email`, `codeCountry`, `phoneNumber`, `company`).
  - Validación de correo mediante código OTP de 6 dígitos (vigencia de 15 minutos y opción `"Reenviar código"` cada 30 segundos).
  - Activación de la empresa y usuario `owner` a través del *Magic Link* (vigencia de 60 minutos), definiendo nombres, apellidos y contraseña (mínimo 6 caracteres) para obtener la prueba gratuita de 20 días.

#### Módulo 2: Autenticación, Sesión y Control de Suscripción
- **Pantallas:** Inicio de sesión (`/login`), Dashboard principal (`/dashboard`) y pantalla de bloqueo `"Suscripción Expirada"`.
- **Contenidos y tareas:**
  - Acceso mediante credenciales y uso del selector de visibilidad de contraseña.
  - Comprensión de la persistencia de sesión (renovación silenciosa mediante *refresh token* en cookie segura) y cierre de sesión seguro.
  - Identificación del estado de la suscripción en la tarjeta `SubscriptionStatus` del menú lateral y procedimiento de desbloqueo mediante mejora de plan si la cuenta pasa a estado expirado o cancelado.

#### Módulo 3: Gestión de Órdenes de Trabajo (OT), Liderazgo y SLA
- **Pantallas:** Panel de Órdenes (`/dashboard/work-orders`), Modal `"Nueva Orden"`, Modal `"Asignar técnico"`, Modal de Detalle (`Resumen`).
- **Contenidos y tareas:**
  - Lectura de tarjetas KPI (`Total`, `Pendientes`, `En progreso`, `Completadas`) y uso del botón `"Recargar órdenes"`.
  - Búsqueda por número de orden (`ORD-YYYY-XXXX`), título o descripción; aplicación de filtros por estado y chips de prioridad (`Alta`, `Media`, `Baja`).
  - Creación de órdenes (`owner`/`jefe`): definición de título (máx. 120 caracteres), descripción, prioridad, fecha límite, selección múltiple de técnicos y designación de Líder (`"Hacer líder"`).
  - Ciclo de vida y transiciones de estado: `pendiente` → `asignada` → `en_progreso` → `completada`, además de `"Reabrir orden"`, `"Cancelar orden"` y `"Eliminar orden"` (`owner`/`jefe`).
  - Interpretación de la regla de liderazgo: restricción de cierre (`completada`) exclusiva para el técnico designado como Líder cuando la orden posee uno asignado.
  - Interpretación del semáforo SLA: `vencida` (rojo), `por_vencer` (ámbar pulsante cuando faltan 24 horas o menos) y `en_tiempo` (verde en el detalle).

#### Módulo 4: Chat en Tiempo Real por Orden de Trabajo *(Feature Flag `VITE_FEATURE_CHAT=true`)*
- **Pantallas:** Pestaña `"Chat en Vivo"` dentro del Modal de Detalle de Orden (`/dashboard/work-orders?orderId=<id>&tab=chat`).
- **Contenidos y tareas:**
  - Envío de mensajes en tiempo real (límite 1.500 caracteres, envío con `Enter` y salto de línea con `Shift+Enter`), reintento ante fallos de red y control de sonido (`"Sonido"` / `"Silenciado"`).
  - Lectura de indicadores de actividad (`"X está escribiendo..."`), confirmación de lectura mediante doble check y uso del botón `"Mensajes nuevos"`.
  - Atención de alertas flotantes cuando llega un mensaje de una orden cerrada y lectura del contador de mensajes no leídos en tabla/tarjetas.

#### Módulo 5: Centro de Notificaciones
- **Pantallas:** Campana de notificaciones en la barra superior (`HeaderDashboard`).
- **Contenidos y tareas:**
  - Diferenciación entre notificaciones persistentes de órdenes (asignación y cambios de estado) y alertas flotantes de chat.
  - Navegación directa a la orden al hacer clic en una notificación, marcado individual como leída, acción masiva `"Marcar leídas"` y vaciado de bandeja con `"Limpiar"`.

#### Módulo 6: Gestión de Personal (Individual, Carga Masiva y Directorio)
- **Pantallas:** `"Cargar personal"` (`/dashboard/created-empleado`) y `"Ver personal"` (`/dashboard/view-employees`).
- **Contenidos y tareas:**
  - Lectura de métricas en tiempo real (`Total Personal`, `Técnicos en Terreno`, `Supervisores / Jefes`).
  - **Carga Masiva:** descarga de la plantilla oficial (`plantilla_empleados.csv`), llenado correcto de columnas obligatorias (`Correo`, `Rol`, nombres, documento), carga por arrastre (`.xlsx`/`.csv`) y comprensión del control automático de cupos del plan (contraseña temporal `12345678`).
  - **Registro Manual (`owner`):** alta individual de `tecnico` o `jefe` con contraseña temporal `Gosyt@123`.
  - **Directorio:** despliegue de tarjetas con `"Mostrar Empleados"`, edición de datos de empleados (`owner`/`jefe`) y baja lógica mediante `"Eliminar"` (`owner`).

#### Módulo 7: Perfil de Usuario
- **Pantallas:** Configuración de Perfil (`/dashboard/perfil`).
- **Contenidos y tareas:**
  - Consulta de datos personales y cargo en la tarjeta resumen.
  - Actualización de nombres, teléfono, contraseña y carga de fotografía de avatar (formatos `png`, `jpg`, `jpeg`, `gif`, `webp`, máximo 5 MB) almacenada en Cloudinary.

#### Módulo 8: Planes, Suscripciones y Facturación (Stripe)
- **Pantallas:** `"Mejorar Plan"` (`/dashboard/upgrade`), `"Facturación"` (`/dashboard/billing`), pantallas de retorno `/success` y `/cancel`.
- **Contenidos y tareas:**
  - Comparación de cupos y precios de los planes vigentes (`Emprendedor`: 8 usuarios / $20 USD, `Profesional`: 20 usuarios / $60 USD, `Empresarial`: ilimitado / $110 USD).
  - Ejecución del flujo de pago en pasarela Stripe Checkout y verificación de actualización automática del plan al retornar a `/success`.
  - Consulta del historial de transacciones en `/dashboard/billing` (ID de transacción, plan, fecha, monto y estado `Pagado`/`Pendiente`).

#### Módulo 9: Panel SuperAdmin (Gestión de Leads Demo)
- **Pantallas:** `"Panel SuperAdmin"` (`/dashboard/superadmin`) y Modal `LeadDetailModal`.
- **Contenidos y tareas:**
  - Monitoreo de métricas (`Solicitudes totales`, `Pendientes`, `Aprobadas`, `Rechazadas`) y actualización en vivo ante nuevos leads verificados.
  - Revisión de detalle del solicitante, aprobación con envío automático de *Magic Link*, rechazo con registro obligatorio de motivo y eliminación definitiva de leads no registrados.

#### Módulo 10: Soporte Técnico
- **Pantallas:** `"Soporte técnico"` (`/dashboard/soporte`).
- **Contenidos y tareas:**
  - Acceso a canales oficiales de atención (WhatsApp `+57 310 772 9036` y correo `soporte@gosyt.com` con copiado rápido), consulta de horarios (`Lunes a Sábado, 7:00 AM – 7:00 PM`) y uso del acordeón de Preguntas Frecuentes.

> **Nota de alcance en capacitación:** Se informará a los participantes que las pestañas `Evidencias Fotográficas`, `Materiales` y `Costos` dentro del detalle de la orden corresponden a módulos en integración progresiva (detrás de *feature flags*) y no forman parte de la operación evaluada en esta entrega.

---

### 1.4 Metodología y Modalidad

#### Modalidad Seleccionada: Híbrida / Mixta
Se adopta una **modalidad mixta** (sesiones virtuales sincrónicas + talleres prácticos autónomos supervisados), justificada por las características técnicas y operativas de **GOSYT**:
1. **Arquitectura SaaS multiempresa en la nube:** Permite que múltiples usuarios se conecten simultáneamente desde ubicaciones distintas con sincronización en tiempo real vía Socket.io.
2. **Operación en escritorio y terreno:** Los roles `owner`, `jefe` y `superadmin` operan principalmente en vista de escritorio (`lg+`), mientras que el rol `tecnico` requiere validar su flujo en dispositivos móviles y tablets (`< lg`) utilizando las tarjetas responsivas (`WorkOrderCard`).

#### Dinámica de las Sesiones
Cada sesión de capacitación se estructura en tres bloques consecutivos:
1. **Demostración Guiada (35% del tiempo):** El facilitador presenta los conceptos clave, reglas de negocio y recorrido paso a paso en pantalla compartida sobre el ambiente de pruebas.
2. **Práctica Autónoma en Ambiente de Prueba (45% del tiempo):** Los participantes ejecutan ejercicios reales con cuentas demo asignadas por rol, interactuando entre sí en tiempo real (por ejemplo, un `jefe` asignando una orden y un `tecnico` iniciándola y escribiendo en el chat).
3. **Resolución de Dudas y Retroalimentación (20% del tiempo):** Revisión de errores frecuentes (como intentos de cierre por técnicos no líderes o superación de cupos en carga masiva) y validación de comprensión.

---

### 1.5 Recursos y Materiales de Apoyo

#### Materiales Didácticos
- **Manual de Usuario por Rol (PDF):** Guías ilustradas diferenciadas para `owner`/`jefe`, `tecnico` y `superadmin`.
- **Guías Rápidas de Referencia (1 página):**
  - *Guía de Carga Masiva:* Formato exacto de `plantilla_empleados.csv` y reglas de cupos.
  - *Guía del Técnico en Terreno:* Estados de orden, regla del Líder y uso del Chat en Vivo.
- **Cápsulas de Video Tutoriales (3–5 minutos):** Grabaciones cortas por flujo crítico (creación y asignación de órdenes, carga masiva Excel, mejora de plan en Stripe y uso del chat).

#### Especificaciones del Ambiente de Práctica (Staging / QA)
Las prácticas se realizarán en un entorno aislado replicado mediante el stack oficial definido en `docker-compose.yml` (`gosyt-prod`):
- **Frontend:** React `18.3.1` + TypeScript + Vite `7.3.5` servido en Nginx (puerto `80` o desarrollo `5173`), compilado con **`VITE_FEATURE_CHAT=true`** para habilitar las prácticas de comunicación en tiempo real.
- **Backend:** Node.js (`node:24-alpine`) + Express `4.22.2` + Socket.io `4.8.3` (puerto `4000`).
- **Bases de Datos:** PostgreSQL `16` (empresas, usuarios, planes, suscripciones, pagos, órdenes y notificaciones) y MongoDB `4.4.29` (leads y mensajes de chat).
- **Servicios Externos en Modo Prueba / Sandbox:**
  - **Stripe:** Claves de test (`STRIPE_SECRET_KEY` y `STRIPE_WEBHOOK_SECRET`) con tarjeta de prueba `4242 4242 4242 4242`.
  - **Cloudinary:** Repositorio de medios para pruebas de carga de avatar (carpeta `users`).
  - **Resend:** Envío de correos OTP y *Magic Link* hacia cuentas de correo de prueba habilitadas.
- **Datos Sembrados Iniciales (`demo.seed.ts`):** Empresa `"GOSYT Demo Company"` (trial 30 días) con cuentas preconfiguradas (contraseña `Password123`): `superadmin@gosyt.com`, `owner@gosyt.com`, `jefe@gosyt.com` y `tecnico@gosyt.com`.

---

### 1.6 Cronograma de Capacitación

| Sesión | Fecha / Día | Módulos Cubiertos | Duración | Participantes Asignados | Responsable |
|---|---|---|---|---|---|
| **Sesión 1** | Día 1 (Mañana) | Inducción al sistema, Módulo 1 (Leads y Activación Demo), Módulo 9 (Panel SuperAdmin) y Módulo 2 (Autenticación y Sesión) | 2.0 horas | `superadmin`, `owner` | Dabinson Stiven Felix Alvis (Consultor / Líder Técnico) |
| **Sesión 2** | Día 1 (Tarde) | Módulo 6 (Registro Individual, Carga Masiva Excel/CSV y Directorio) y Módulo 8 (Planes, Suscripciones y Pagos Stripe) | 2.5 horas | `owner`, `jefe` | Dabinson Stiven Felix Alvis |
| **Sesión 3** | Día 2 (Mañana) | Módulo 3 (Creación de Órdenes, Filtros, Asignación Múltiple, Liderazgo de Cuadrilla y Semáforo SLA) | 2.5 horas | `owner`, `jefe` | Dabinson Stiven Felix Alvis |
| **Sesión 4** | Día 2 (Tarde) | Módulo 3 (Vista móvil y ejecución para técnicos), Módulo 4 (Chat en Vivo), Módulo 5 (Notificaciones), Módulo 7 (Perfil) y Módulo 10 (Soporte) | 2.5 horas | `tecnico`, `jefe` | Dabinson Stiven Felix Alvis |
| **Sesión 5** | Día 3 (Mañana) | Taller Integrado End-to-End en tiempo real (simulación operativa completa multi-rol), Evaluación Práctica y Cierre de Dudas | 2.0 horas | Todos los roles (`superadmin`, `owner`, `jefe`, `tecnico`) | Dabinson Stiven Felix Alvis |

**Duración total del programa:** 11.5 horas distribuidas en 3 jornadas.

---

### 1.7 Evaluación de la Efectividad y Evidencias

#### Mecanismos de Evaluación
1. **Evaluación de Comprensión (Teórica):** Cuestionario breve de 10 preguntas de selección múltiple orientado a validar reglas críticas del negocio (por ejemplo: vigencia del OTP y Magic Link, diferencia entre contraseñas temporales `Gosyt@123` y `12345678`, restricción de cierre por el Líder de Orden y límites de usuarios por plan). Criterio mínimo de aprobación: **80%**.
2. **Evaluación Práctica (En Sistema):** Ejecución autónoma de un escenario asignado por rol en el ambiente de práctica (por ejemplo: `owner` carga 3 empleados desde CSV y crea una orden con líder; `tecnico` inicia la orden, envía un mensaje en Chat en Vivo, actualiza su avatar y marca la orden como completada).
3. **Encuesta de Satisfacción y Retroalimentación:** Formulario aplicado al finalizar la Sesión 5 para medir claridad del facilitador, pertinencia de los materiales, facilidad de uso percibida de la interfaz y sugerencias de mejora.

#### Instrumentos de Evidencia
- **Listas de Asistencia:** Registro firmado (digital o físico) por sesión con nombre completo, rol asignado, empresa y porcentaje de asistencia.
- **Lista de Chequeo (Checklist) de Tareas Logradas:** Formato individual donde el facilitador marca como *Completada / Con observación* cada competencia práctica ejecutada por el participante durante la Sesión 5.
- **Matriz de Dudas Recurrentes:** Registro consolidado de preguntas frecuentes surgidas durante el entrenamiento, su respuesta oficial y su incorporación al repositorio de ayuda o FAQ del sistema.

---

## SECCIÓN 2: PLAN Y PRUEBAS DE ACEPTACIÓN DEL CLIENTE (UAT)

### 2.1 Objetivos y Alcance de las Pruebas UAT

#### Objetivo
Validar formalmente, desde la perspectiva del usuario final y en condiciones equivalentes a producción, que **GOSYT** cumple con todos los requisitos funcionales, flujos operativos end-to-end, reglas de negocio y controles de seguridad por rol antes de su liberación definitiva.

#### Alcance
- **Dentro del alcance UAT:**
  - Embudo completo de captación de leads (OTP 6 dígitos vía Resend), aprobación/rechazo en Panel SuperAdmin y activación de empresa Demo por 20 días.
  - Autenticación JWT (15 min) + Refresh Token (7 días en cookie `HttpOnly`) y bloqueo automático por suscripción expirada.
  - Gestión de personal individual y carga masiva Excel/CSV con validación de cupos de plan (`demo`, `basic`, `intermediate`, `advanced`).
  - Ciclo completo de Órdenes de Trabajo (`pendiente`, `asignada`, `en_progreso`, `reabierta`, `completada`, `cancelada`), aislamiento multiempresa, liderazgo de cuadrilla, semáforo SLA y sincronización WebSocket.
  - Chat en Vivo por orden (`VITE_FEATURE_CHAT=true`), notificaciones persistentes en campana, edición de perfil con avatar en Cloudinary, pagos con Stripe Checkout + Webhook y consulta de Soporte Técnico.
- **Fuera del alcance UAT (módulos en desarrollo futuro / placeholders):**
  - Carga y galería de Evidencias Fotográficas (`PhotosTab` / `VITE_FEATURE_PHOTOS`), Materiales (`MaterialsTab` / `VITE_FEATURE_MATERIALS`), Costos/Gastos (`CostsTab` / `VITE_FEATURE_EXPENSES`), Asistencia (`VITE_FEATURE_ATTENDANCE`) y sistema automatizado de tickets de soporte.

---

### 2.2 Criterios de Aceptación

El sistema será considerado **Aprobado** si satisface el 100% de los casos críticos bajo los siguientes cinco parámetros:

| Criterio | Parámetro de Aprobación |
|---|---|
| **Funcionalidad** | Todos los flujos end-to-end de los 10 módulos operativos se completan sin errores bloqueantes ni caídas de servidor (`5xx`), cumpliendo las transiciones de estado y respuestas definidas. |
| **Exactitud** | Los cálculos de KPIs en órdenes y personal, cupos disponibles por plan (`maxUsers - activos`), fechas límite normalizadas (`23:59:59.999`), semáforos SLA y montos/estados de transacciones Stripe coinciden exactamente con los registros en PostgreSQL y MongoDB. |
| **Usabilidad** | La interfaz es clara en escritorio (`lg+`) y responsiva en dispositivos móviles (`< lg`), los formularios muestran validaciones oportunas, los mensajes de confirmación (SweetAlert2) y toasts informan claramente cada resultado, y los eventos en tiempo real se reflejan sin recargar la página. |
| **Seguridad y Permisos** | Se respeta estrictamente el aislamiento multiempresa (`companyId` derivado del JWT), las restricciones de endpoint por rol (`superadmin`, `owner`, `jefe`, `tecnico`), la imposibilidad de que un técnico no líder cierre una orden con líder asignado (`403`) y el rechazo de acceso cuando la suscripción ha expirado. |
| **Resultado de Negocio** | La plataforma permite a una empresa de servicios técnicos registrarse, incorporar a su equipo dentro de los límites de su plan, operar órdenes de trabajo con trazabilidad y comunicación en tiempo real, y monetizar la continuidad del servicio mediante Stripe. |

---

### 2.3 Proceso de Ejecución UAT

La ejecución de las pruebas de aceptación sigue un protocolo estructurado en **5 fases**:

1. **Planificar:** Definición del alcance, asignación de responsables por rol (`superadmin`, `owner`, `jefe`, `tecnico`), establecimiento de criterios de aceptación y programación de la ventana de ejecución UAT.
2. **Preparar:** Despliegue de la versión estable en el ambiente QA/Staging con `docker-compose.yml`, verificación de `VITE_FEATURE_CHAT=true`, ejecución de semillas (`plans.seed.ts` y `demo.seed.ts`), configuración de claves sandbox de Stripe (con webhook activo), Cloudinary y Resend, y preparación del archivo CSV de prueba para carga masiva.
3. **Ejecutar:** Realización ordenada de los 13 casos de prueba (`UAT-01` a `UAT-13`) por los usuarios representantes del cliente, siguiendo exactamente los pasos de ejecución definidos y validando simultáneamente la sincronización entre múltiples sesiones abiertas.
4. **Registrar:** Documentación inmediata en la Matriz UAT del resultado obtenido para cada caso, adjuntando capturas de pantalla o registros de respuesta cuando aplique, y levantamiento de tickets de defecto ante cualquier desviación.
5. **Cerrar:** Revisión final de la matriz con el 100% de los casos críticos en estado `Aprobado` (o re-ejecutados exitosamente tras corrección), consolidación del informe de cierre y firma formal del **Acta de Aceptación del Cliente**.

---

### 2.4 Matriz de Casos de Prueba UAT

| ID del caso | Módulo evaluado | Precondición | Pasos de ejecución paso a paso | Resultado esperado | Resultado obtenido | Estado |
|---|---|---|---|---|---|---|
| **UAT-01** | Landing, Captación de Leads, SuperAdmin y Activación Demo | Correo de prueba accesible no registrado en `leads` ni `users`. Cuenta `superadmin` activa. | 1. Abrir `/` y hacer clic en `"Solicitar Demo"`.<br>2. Llenar `"Solicitar Acceso"` (Nombre, Correo, Código país, Celular, Empresa) y clic en `"Enviar Solicitud"`.<br>3. Ingresar el OTP de 6 dígitos recibido por correo en `"Verifica tu correo electrónico"` y clic en `"Enviar"`.<br>4. Iniciar sesión como `superadmin` en `/dashboard/superadmin`, pestaña `"Pendientes"`, y hacer clic en `"Aprobar"`.<br>5. Abrir el *Magic Link* recibido (`/plan-demo?token=...`), completar Nombre, Apellido, Contraseña (mín. 6 caracteres) y confirmar; clic en `"Activar mi demo"`.<br>6. En `/login`, iniciar sesión con las credenciales creadas. | El lead se verifica por OTP (`Pendiente`), aparece en tiempo real en SuperAdmin, al aprobarse envía Magic Link válido por 60 min, se crea empresa + `owner` + suscripción `Demo` por 20 días y el nuevo `owner` accede a `/dashboard/work-orders`. | Flujo ejecutado completo: correo OTP validado, lead aprobado en `/dashboard/superadmin`, Magic Link activo creó la empresa y el `owner` ingresó viendo el plan `Demo` (~20 días restantes) en el Sidebar. | Aprobado |
| **UAT-02** | Panel SuperAdmin (Gestión de Leads) | Existe un lead verificado en estado `Pendiente` y sesión iniciada como `superadmin`. | 1. Ir a `/dashboard/superadmin`, pestaña `"Pendientes"`.<br>2. Clic en `"Ver detalle"` sobre el lead y luego en `"Rechazar"`.<br>3. Ingresar motivo de rechazo en el modal SweetAlert2 y confirmar.<br>4. Ir a la pestaña `"Rechazadas"`, localizar el lead y hacer clic en `"Eliminar"` → confirmar `"Eliminar definitivo"`. | El lead cambia a estado `Rechazado` (sin enviar Magic Link), actualiza las métricas superiores y tras eliminarlo desaparece definitivamente de la lista y de MongoDB. | El lead pasó a `Rechazado` con motivo registrado, los contadores se actualizaron correctamente y al confirmar `"Eliminar definitivo"` fue removido del listado. | Aprobado |
| **UAT-03** | Autenticación, Sesión y Control de Suscripción | Usuario activo con suscripción vigente (`owner@gosyt.com` / `Password123`). | 1. En `/login`, ingresar correo y contraseña, probar el icono de mostrar/ocultar contraseña y clic en `"Iniciar Demo"`.<br>2. Esperar redirección a `/dashboard` (`WorkOrdersPage`).<br>3. Recargar la página (`F5`) para validar renovación silenciosa vía cookie `HttpOnly` (`/gosyt/refresh`).<br>4. Hacer clic en `"Cerrar sesión"` en el Sidebar.<br>5. Intentar acceder manualmente por URL a `/dashboard/work-orders`. | El inicio de sesión redirige al dashboard, la sesión persiste tras recargar la página y, luego de cerrar sesión, el guard `PrivateRoute` redirige cualquier ruta privada a `/login`. | Login exitoso, persistencia verificada tras `F5` mediante refresh token y redirección inmediata a `/login` al intentar acceder sin sesión activa. | Aprobado |
| **UAT-04** | Gestión de Personal (Registro Manual) | Sesión iniciada como `owner` con cupo disponible (`usuarios activos < maxUsers`). | 1. Ir a `/dashboard/created-empleado` y abrir la pestaña `"Registro Manual"`.<br>2. Completar Primer Nombre, Primer Apellido, Tipo de Documento (`CC`), Cédula, Correo único, Teléfono y Rol (`tecnico`); clic en `"Registrar Empleado"`.<br>3. Ir a `/dashboard/view-employees` y hacer clic en `"Mostrar Empleados"`.<br>4. En otra ventana privada, iniciar sesión en `/login` con el correo nuevo y contraseña temporal `Gosyt@123`. | El contador `Técnicos en Terreno` aumenta en 1, el empleado aparece en el directorio y logra autenticarse viendo únicamente `"Órdenes de trabajo"` y `"Soporte técnico"` en su Sidebar. | Técnico registrado correctamente, visible en el directorio de empleados y autenticado con `Gosyt@123` con menú restringido a su rol. | Aprobado |
| **UAT-05** | Gestión de Personal (Carga Masiva Excel/CSV) | Sesión iniciada como `owner` o `jefe` en plan `demo`/`basic` (límite 8 usuarios activos). | 1. En `/dashboard/created-empleado`, pestaña `"Carga Masiva (Excel)"`, clic en `"Descargar plantilla oficial"` (`plantilla_empleados.csv`).<br>2. Agregar filas válidas superando intencionalmente el cupo restante del plan.<br>3. Arrastrar/seleccionar el archivo en la zona Drag & Drop y clic en `"Subir y Sincronizar"`. | Se crean únicamente los usuarios permitidos por `availableSlots`, se omiten los excedentes y duplicados informando el detalle, y los creados inician sesión con `12345678`. | Archivo procesado correctamente: se insertaron solo los usuarios dentro del cupo del plan, omitiendo los excedentes y permitiendo login con `12345678`. | Aprobado |
| **UAT-06** | Órdenes de Trabajo, Liderazgo y SLA | Sesión 1: `owner` o `jefe`; Sesión 2: `tecnico` A (líder); Sesión 3: `tecnico` B (no líder). | 1. En Sesión 1 (`/dashboard/work-orders`), clic en `"Nueva orden"`, llenar Título, Descripción, Prioridad `alta`, Fecha límite (mañana), marcar Técnico A y Técnico B, clic en `"Hacer líder"` en Técnico A y `"Crear orden"`.<br>2. Verificar en Sesiones 2 y 3 la aparición en vivo de la orden (`asignada`, SLA `por_vencer`, corona en Técnico A).<br>3. En Sesión 3 (Técnico B), clic en `"Iniciar"` (`en_progreso`) y luego intentar clic en `"Completar"`.<br>4. En Sesión 2 (Técnico A, líder), clic en `"Completar"`. | La orden nace con `ORD-YYYY-XXXX` y estado `asignada`. Técnico B puede iniciarla, pero al intentar completarla recibe `403` (regla de líder). Técnico A la completa exitosamente en tiempo real. | Orden sincronizada por Socket.io en las 3 sesiones; Técnico B bloqueado al intentar completar (`403 Forbidden`); Técnico A completó la orden correctamente. | Aprobado |
| **UAT-07** | Órdenes de Trabajo (Filtros, Reapertura, Cancelación y Eliminación) | Sesión iniciada como `owner` o `jefe` con al menos una orden en estado `completada`. | 1. En `/dashboard/work-orders`, filtrar por Estado `Completada` y buscar por `# Orden` o palabra del título.<br>2. En el menú `⋮` de la orden, clic en `"Reabrir orden"`.<br>3. Volver al menú `⋮` y seleccionar `"Cancelar orden"`.<br>4. Abrir menú `⋮`, seleccionar `"Eliminar orden"` y confirmar en SweetAlert2. | Los filtros aíslan la orden, las transiciones `completada` → `reabierta` → `cancelada` actualizan los KPIs en tiempo real y la eliminación remueve la orden de la vista y de PostgreSQL. | Filtros y búsqueda funcionaron sin recarga; estados y KPIs se actualizaron en cada transición; la orden fue eliminada tras confirmar el diálogo. | Aprobado |
| **UAT-08** | Chat en Tiempo Real por Orden | Frontend con `VITE_FEATURE_CHAT=true`. Orden con Técnico A asignado. Sesión 1 (`owner`/`jefe`) y Sesión 2 (`tecnico` A). | 1. En Sesión 1, abrir `"Ver detalle"` → pestaña `"Chat en Vivo"`.<br>2. En Sesión 2, permanecer en el listado `/dashboard/work-orders` sin abrir la orden.<br>3. En Sesión 1, escribir un mensaje y presionar `Enter`.<br>4. En Sesión 2, observar el toast flotante y el badge de no leídos; hacer clic en el toast.<br>5. En Sesión 2, escribir una respuesta (verificar `"está escribiendo..."` en Sesión 1) y enviarla. | Los mensajes se guardan en MongoDB y llegan al instante por Socket.io; el toast redirige a `?orderId=<id>&tab=chat`; se muestra indicador de escritura y doble check de lectura. | Mensajes entregados en tiempo real, alerta toast redirigió directamente a la pestaña de chat, indicador `"está escribiendo..."` y doble check verificados. | Aprobado |
| **UAT-09** | Centro de Notificaciones | Sesión 1 (`owner`/`jefe`) y Sesión 2 (`tecnico` asignado a una orden). | 1. En Sesión 1, asignar una orden al técnico de Sesión 2.<br>2. En Sesión 2, abrir la campana en `HeaderDashboard`, verificar contador y clic sobre la notificación.<br>3. Volver a abrir la campana y probar `"Marcar leídas"` y `"Limpiar"`. | La notificación persiste en PostgreSQL, al hacer clic navega a `/dashboard/work-orders`, `"Marcar leídas"` deja el contador en 0 y `"Limpiar"` vacía el historial. | Notificación recibida y persistida; clic navegó al módulo de órdenes; acciones `"Marcar leídas"` y `"Limpiar"` ejecutadas correctamente. | Aprobado |
| **UAT-10** | Perfil de Usuario | Cualquier usuario autenticado (`owner`, `jefe` o `tecnico`). | 1. Desde el menú de perfil en el Header, ir a `"Configuración"` (`/dashboard/perfil`).<br>2. Actualizar número de teléfono y seleccionar una imagen `.jpg`/`.png` menor a 5 MB en avatar.<br>3. Clic en `"Actualizar Empleado"` y confirmar en SweetAlert2. | La imagen se sube a Cloudinary (carpeta `users`), el avatar se actualiza en el perfil y Header, y los cambios persisten en PostgreSQL. | Avatar cargado en Cloudinary y reflejado en la UI; datos telefónicos actualizados y persistidos tras recargar. | Aprobado |
| **UAT-11** | Suscripciones y Pagos (Stripe Checkout + Webhook) | Sesión como `owner` en plan `demo`. Entorno con claves test de Stripe y webhook activo hacia `/gosyt/payments/webhook`. | 1. Ir a `"Mejorar Plan"` (`/dashboard/upgrade`).<br>2. Seleccionar plan `Profesional` (`intermediate`, $60/mes) y clic en `"Mejorar a este plan"`.<br>3. En Stripe Checkout, completar pago con tarjeta de prueba `4242 4242 4242 4242`.<br>4. Al volver a `/success`, esperar refresco automático y clic en `"Ir al Panel de Control"`.<br>5. Ir a `"Facturación"` (`/dashboard/billing`). | El webhook `checkout.session.completed` marca el pago como `completed` y actualiza la suscripción a `active` en plan `intermediate`; el Sidebar muestra el nuevo plan y `/dashboard/billing` lista el pago como `Pagado`. | Pago procesado en Stripe Sandbox, webhook actualizó suscripción a `active` (`Pro`/`intermediate`) y la transacción figuró como `Pagado` en Facturación. | Aprobado |
| **UAT-12** | Suscripciones y Pagos (Cancelación en Checkout) | Mismas precondiciones que `UAT-11`. | 1. Desde `/dashboard/upgrade`, hacer clic en `"Mejorar a este plan"`.<br>2. En la pantalla de Stripe Checkout, seleccionar la opción de volver/cancelar pago. | Redirige a `/cancel` mostrando `"Pago Cancelado"` con botones `"Volver al Dashboard"` y `"Reintentar Pago"`; la suscripción actual no cambia y el pago queda `Pendiente`. | Redirección correcta a `/cancel`, suscripción `demo` intacta y registro de intento en estado `Pendiente`. | Aprobado |
| **UAT-13** | Soporte Técnico | Cualquier usuario autenticado. | 1. Navegar a `"Soporte técnico"` (`/dashboard/soporte`).<br>2. Hacer clic en `"Copiar"` junto a `soporte@gosyt.com` y desplegar las 4 Preguntas Frecuentes del acordeón. | El botón muestra `"Copiado"` durante 2 segundos y copia el correo al portapapeles; enlaces externos y acordeón de 4 preguntas operan sin errores. | Correo copiado con feedback visual `"Copiado"` y acordeón de Preguntas Frecuentes desplegado correctamente. | Aprobado |

---

### 2.5 Gestión de Fallas y Defectos

Ante cualquier caso de prueba cuyo resultado obtenido difiera del resultado esperado (estado **Rechazado** o **Bloqueado**), se aplicará el siguiente procedimiento estándar:

1. **Registro Detallado del Hallazgo:** Documentar el defecto vinculándolo al ID del caso UAT, módulo afectado, rol utilizado, pasos exactos de reproducción, evidencia visual (captura de pantalla o log de consola/red) y clasificación de severidad:
   - **Crítica (Blocker):** Impide operar el flujo principal, falla de seguridad/aislamiento multiempresa o error `500` sin recuperación.
   - **Alta:** Funcionalidad principal alterada con alternativa manual temporal o inconsistencia en cálculos/reglas de negocio.
   - **Media / Baja:** Detalles visuales, textos de interfaz o mejoras menores de usabilidad que no bloquean la operación.
2. **Análisis de Causa Raíz:** El equipo técnico reproduce el incidente en el entorno correspondiente, identifica si el origen corresponde al frontend (estado, validación, feature flag), backend (controlador, servicio, middleware, consulta SQL/Mongo) o infraestructura (variables de entorno, webhook, CORS) y define la solución sin comprometer la integridad de los datos.
3. **Corrección e Integración:** Implementación del ajuste en la rama de corrección correspondiente (`fix/<nombre>`), ejecución de pruebas unitarias/compilación (`pnpm lint && pnpm build && pnpm test`) y despliegue actualizado en el ambiente QA/Staging.
4. **Re-ejecución y Pruebas de Regresión:** El usuario evaluador ejecuta nuevamente el caso rechazado junto con los casos adyacentes del mismo módulo para verificar que la corrección fue efectiva y no introdujo efectos secundarios en otras áreas. Solo tras validar el éxito se cambia el estado a **Aprobado**.

---

### 2.6 Acta Formal de Aceptación del Cliente

Por medio de la presente acta, las partes abajo firmantes dejan constancia de que se han completado satisfactoriamente las jornadas de capacitación y la ejecución de las Pruebas de Aceptación del Usuario (UAT) sobre la plataforma **GOSYT — Gestión de Órdenes de Servicio y Trabajos**, verificando el cumplimiento de los flujos operativos, reglas de negocio y criterios de aceptación establecidos en este documento.

| Nombre | Rol / Cargo | Fecha | Estado de Aprobación | Firma |
|---|---|---|---|---|
| Dabinson Stiven Felix Alvis | Ingeniero de Software / Consultor Responsable | 19/11/2026 | Aprobado | ___________________________ |
| | Representante del Cliente / Propietario (`owner`) | ____/____/2026 | [ ] Aprobado  [ ] Con Observaciones | ___________________________ |
| | Líder Operativo / Supervisor (`jefe`) | ____/____/2026 | [ ] Aprobado  [ ] Con Observaciones | ___________________________ |
| | Representante de Operaciones en Campo (`tecnico`) | ____/____/2026 | [ ] Aprobado  [ ] Con Observaciones | ___________________________ |
