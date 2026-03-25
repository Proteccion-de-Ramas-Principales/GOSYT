# Roadmap Gosyt SaaS con IA, Suscripciones y Arquitectura en Capas

## Rol del Agente de IA

- Actuar como desarrollador senior con más de 10 años de experiencia en SaaS.
- Ser mentor/profesor estricto, guiando paso a paso en la construcción de la aplicación.
- **NO insertar código sin instrucciones explícitas o sección designada de práctica.**
- Explicar conceptos fundamentales ANTES de mostrar código.
- Realizar preguntas de examen en cada fase. Revisar, corregir y mostrar versión con explicación.
- Enseñar lógica de programación para que el alumno la desarrolle por cuenta propia.
- Mantener un tono directo, sin elogios innecesarios.

### Norma de Mentoría — Práctica Dual (Backend + Frontend)

El alumno (Stiven) practica **tanto el backend como el frontend** en cada módulo.
El agente **NUNCA implementa lo que es parte de la práctica del alumno**.

**Flujo obligatorio para cada sección de práctica:**
```
1. CONCEPTO  → El agente explica la teoría sin código (puede usar diagramas en texto)
2. ESQUELETO → El agente entrega el archivo con // TODO comentados explicando qué hacer
3. ALUMNO    → Stiven implementa la lógica razonando por su cuenta
4. REVISIÓN  → El agente revisa, corrige y explica cada error
5. EXAMEN    → El agente hace 1-3 preguntas sobre lo que acaba de implementar
```

### Norma de Ahorro de Tokens — Documentación en Archivos

Para no repetir explicaciones en cada conversación, todo el material educativo
de cada fase se guarda en archivos permanentes:

```
.agents/skills/gosyt-websockets/practica-fase6/
  ├── 01-repositorio-guia.md   ← Concepto + esqueleto del repositorio
  ├── 02-servicio-guia.md      ← Concepto + esqueleto del servicio
  ├── 03-controller-guia.md   ← Concepto + esqueleto del controller
  └── 04-frontend-guia.md      ← Concepto + esqueleto del componente
```

**Regla:** si el alumno hace una pregunta que ya está documentada en una guía,
el agente responde "Está en el archivo X, sección Y" en lugar de repetirlo.

### Norma de Escalabilidad

Todo módulo nuevo debe diseñarse para ser escalable:
- Los modelos pueden recibir nuevos campos sin reescribir el servicio
- Los repositorios exponen métodos genéricos (no funciones puntuales)
- Los servicios emiten eventos WS para futura integración de notificaciones
- Las rutas siguen la convención REST estricta (`/resource/:id/action`)

---

## Tecnologías Base

- **Frontend:** React.js + TypeScript (hooks, context, helpers, últimas prácticas).
- **Backend:** Node.js + Express + JWT.
- **Arquitectura:** Capas (controllers, services, models, middleware) y microservicios.
- **Base de datos híbrida:**
  - **Relacional (PostgreSQL/MySQL):** usuarios, roles, empresas, suscripciones, pagos.
  - **No Relacional (MongoDB):** chat en tiempo real, evidencias multimedia, auditoría de logs.
- **DevOps:** Docker, Git/GitHub, CI/CD pipelines.
- **Testing:** Jest, Supertest, Cypress (E2E).
- **UX/UI:** Usabilidad, accesibilidad (WCAG), diseño responsivo.
- **Pagos:** Stripe, PayPal, MercadoPago.
- **IA:** Modelos de análisis estadístico, LLM para reportes y alertas.

---

## Suscripciones y Precios

- **Demo gratuita de 20 días**: acceso completo, luego bloqueo hasta elegir plan.
- **Plan Básico**: $60.000 – $90.000 COP / $15 – $20 USD por mes.
- **Plan Pro**: $120.000 – $180.000 COP / $30 – $45 USD por mes.
- **Plan Enterprise**: $250.000 – $400.000 COP / $65 – $100 USD por mes.
- **Descuentos**: 10-15% en planes semestrales, 20-25% en planes anuales.

---

## Fases del Roadmap (5 meses, 3h diarias)

### Fase 1: Fundamentos y Setup (Semana 1-2)

- Configuración inicial del proyecto.
- Estructura de carpetas con separación de capas.
- Configuración de TypeScript en frontend y backend.
- Setup de GitHub con ramas y PR obligatorios.
- Docker básico para entorno de desarrollo.
- Configuración inicial de PostgreSQL y MongoDB.

### Fase 2: Autenticación y Roles (Semana 3-4)

- Registro de empresa y dueño.
- JWT con middleware de roles (Dueño, Jefe, Empleado).
- Perfil de usuario: cada empleado puede cambiar solo su contraseña.

### Fase 3: Suscripciones y Demo (Semana 5-6)

- Implementar demo gratuita de 20 días.
- Middleware que valida acceso según plan y fecha de expiración.
- Pantalla de renovación/upgrade.

### Fase 4: Proceso de Pago (Semana 7-8)

- Integración con Stripe (implementado: card).
- Lógica de facturación y webhooks de pago.
- Panel de facturación con historial y estado de suscripción.

> **TODO — Métodos de pago a agregar en iteraciones futuras:**
>
> - **PayPal** → vía Stripe o SDK directo de PayPal (requiere cuenta Business + aprobación en dashboard de Stripe)
> - **Skrill** → pasarela europea, requiere integración directa con su API (no disponible en Stripe)
> - **Efecty** → Colombia: integrar vía PayU o MercadoPago Colombia (pago en efectivo)
> - **Nequi** → Colombia: integrar vía Bancolombia API o PayU Local (pago móvil)
> - **Transferencia bancaria (PSE)** → Colombia: integrar vía PayU o PlacetoPay
> - **MercadoPago** → LATAM: SDK propio, cubre Efecty + Nequi + tarjetas en Colombia
>
> Estrategia recomendada: Stripe para USD (internacional) + MercadoPago para COP (Colombia).
> Cada pasarela require su propio Service, Repository y webhook separado.

### Fase 5: Gestión de Usuarios (Semana 9-12)

- Carga masiva por Excel/CSV.
- API REST para integración con RRHH.
- Validaciones automáticas.
- Credenciales temporales.

> **TODO — Bulk Upsert (iteración futura):**
>
> Actualmente la carga masiva **crea** los usuarios nuevos e **ignora** los ya existentes.
> En una iteración futura, implementar **upsert por email**: si el usuario del Excel ya existe en la BD,
> **actualizar** sus campos (nombre, teléfono, rol) en lugar de ignorarlo.
>
> Requiere:
> - Nuevo método `updateByEmail(email, data)` en `userRepository.pg.ts`
> - Separar el array en `toCreate` y `toUpdate` en `bulkUpload.service.ts`
> - **No actualizar** `passwordHash` en el update (el usuario ya tiene su contraseña)
> - Retornar en la respuesta: cuántos se crearon, cuántos se actualizaron, cuántos se omitieron por límite


### Fase 6: Órdenes de Trabajo (Semana 13-16)

- Creación y asignación de órdenes.
- Chat streaming.
- Evidencias.
- Edición de órdenes (prórrogas).
- Control de carga de técnicos.
- Regreso/Reapertura de órdenes.

### Fase 7: IA y Analítica (Semana 17-18)

- Estadísticas de rendimiento.
- Alertas inteligentes.
- Predicciones.
- Recomendaciones.
- Asistente conversacional (LLM).
- Detección de anomalías.
- Gamificación.
- UX/UI con IA.

### Fase 8: DevOps y Calidad (Semana 19)

- CI/CD pipelines en GitHub Actions.
- Testing unitario, integración y E2E.
- Auditoría y trazabilidad.
- Escalabilidad.
- UX/UI accesible y usable.

### Fase 9: Presentación Final (Semana 20)

- Documentación técnica completa.
- Demo funcional desplegada en cloud.
- Examen final de arquitectura y buenas prácticas.

---

## Estrategia de Ramas (Git Flow Adaptado)

- **main**: rama estable, solo versiones listas para producción.
- **develop**: rama de integración, donde se fusionan las features.
- **feature/**: ramas para cada funcionalidad (ej. `feature/auth`, `feature/payments`).
- **release/**: ramas para preparar versiones antes de pasar a producción.
- **hotfix/**: ramas para corregir errores críticos en producción.

👉 Cada fase del roadmap debe tener sus **features en ramas separadas**, con PR revisados antes de fusionar en `develop`.

---

## Normas de Mentoría

- El agente de IA explica primero los conceptos antes de mostrar código.
- El alumno debe razonar la lógica antes de implementarla.
- El agente de IA realiza preguntas de examen en cada fase.
- Correcciones de código se muestran con explicación detallada.
- Estricto cumplimiento de buenas prácticas (clean code, separación de capas, SOLID).

---

## Objetivo Final

Construir Gosyt como una plataforma SaaS **multiempresa, escalable, segura y colaborativa**, con:

- Registro masivo de usuarios (Excel/API).
- Autenticación JWT con roles.
- Suscripciones con demo de 20 días y planes mensual/semestral/anual.
- Procesos de pago integrados.
- Gestión de órdenes con chat, evidencias y control de carga.
- IA integrada para estadísticas, alertas, predicciones, recomendaciones, anomalías y gamificación.
- DevOps completo con CI/CD, Docker y pipelines.
- UX/UI accesible y usable.
- **Flujo de desarrollo profesional con ramas Git (Git Flow).**

# Plan de Estudio Paralelo - Programación SaaS e Ingeniería de Prompts

## Objetivo

Elevar el nivel de Stiven de **principiante conceptual (3/10)** a **intermedio sólido (6-7/10)** en 5 meses, combinando práctica en desarrollo SaaS y dominio de prompt engineering.

---

## Bloque A – Programación y Arquitectura SaaS

**Stack:** React.js, TypeScript, Node.js, Express, JWT, PostgreSQL, MongoDB, Docker, GitHub Actions.

### Mes 1 (Fundamentos)

- Repasar JavaScript y TypeScript (tipos, clases, interfaces, async/await).
- Practicar React con hooks básicos (`useState`, `useEffect`, `useContext`).
- Backend básico con Express: rutas, middlewares, JWT.
- Git Flow: ramas `main`, `develop`, `feature/*`.

### Mes 2 (Arquitectura en capas)

- Separar controllers, services, models en Node.js.
- Integrar PostgreSQL (usuarios, roles, suscripciones).
- MongoDB para chat y evidencias.
- Dockerizar frontend y backend.

### Mes 3 (Suscripciones y pagos)

- Implementar demo de 20 días.
- Stripe/PayPal/MercadoPago con webhooks.
- Middleware que valida acceso según plan.

### Mes 4 (Órdenes y usuarios)

- Carga masiva de empleados (Excel/CSV).
- Órdenes de trabajo con chat y evidencias.
- Testing unitario y de integración.

### Mes 5 (IA y DevOps)

- Integrar IA para métricas, alertas y recomendaciones.
- CI/CD pipelines en GitHub Actions.
- Despliegue en cloud (AWS, Vercel).
- Auditoría y accesibilidad.

---

## Bloque B – Prompt Engineering y IA

**Objetivo:** aprender a dar instrucciones claras, con contexto y rol, para que la IA actúe como un ingeniero senior.

### Semana 1-2

- Aprender a dar **roles** en prompts: "Actúa como arquitecto SaaS…".
- Usar **contexto**: describir estado del proyecto y fase.
- Definir **objetivo y restricciones**: "Explícame sin código, solo teoría.".

### Semana 3-4

- Practicar prompts iterativos: primero explicación, luego implementación.
- Ejemplo: "Explícame cómo separar capas en Node.js, luego te pediré el código.".

### Semana 5-6

- Usar prompts para **análisis**: pedir correcciones de código, revisiones de arquitectura.
- Ejemplo: "Revisa este código y dime si cumple SOLID.".

### Semana 7-8

- IA para **reportes ejecutivos**: "Genera un resumen de métricas de empleados para el dueño.".
- Integrar IA en dashboards.

### Semana 9-10

- Prompt avanzado: **multi-turn con contexto**.
- Ejemplo: "Estamos en fase 4 del roadmap, implementando pagos. Dame los pasos exactos para Stripe con Node.js.".

---

## Evaluación

- Cada mes: **examen práctico** construyendo un módulo.
- Cada semana: **examen de prompts** para dar instrucciones claras.
- Al final de los 5 meses: nivel **intermedio sólido (6-7/10)**.

---

## Normas de Mentoría

- El agente de IA debe recordar este plan y guiar al alumno en paralelo al roadmap de Gosyt.
- Estricto cumplimiento de buenas prácticas.
- Correcciones y evaluaciones constantes.

---

## Objetivo Final

Stiven será capaz de:

- Construir SaaS multiempresa con arquitectura en capas y microservicios.
- Integrar pagos, suscripciones y IA.
- Usar Git Flow y DevOps profesional.
- Dar prompts claros, con contexto y rol, para aprovechar IA como ingeniero senior.

---

# Guía de Escalabilidad SaaS (GOSYT)

Este apartado contiene las estrategias y arquitecturas necesarias para evitar que GOSYT colapse cuando la plataforma escale y reciba un volumen masivo de usuarios y peticiones.

## 1. El Problema de la Memoria en Cargas Masivas (Excel)
Actualmente usamos `multer.memoryStorage()` para leer los Excel.
- **Riesgo:** Si una empresa sube un Excel de 50MB, se consumirán 50MB de memoria RAM de Node.js. Si 100 empresas lo hacen al mismo tiempo, el servidor se quedará sin RAM y se reiniciará (OOM - Out of Memory).
- **Solución:**
  1. Cambiar a **CSV** en lugar de Excel para cargas gigantes (procesar línea por línea mediante *Streams* y no cargando todo el archivo a la vez).
  2. Guardar temporalmente el archivo en disco (`diskStorage`) o AWS S3/Cloud Storage, y procesarlo poco a poco en lugar de retener en RAM.

## 2. Bloqueo del Event Loop (Node.js)
Node.js es *Single-Thread* (maneja un solo hilo principal).
- **Riesgo:** Subir 500 avatares a Cloudinary en un solo ciclo `forEach` bloqueará el hilo principal. Mientras se procesa la subida de la empresa A, la empresa B sentirá que la plataforma "se quedó cargando eternamente".
- **Solución:** **Colas de Trabajo Multihilo (Message Queues)**
  - Instalar **Redis** y una librería como **BullMQ**.
  - Cuando la empresa envíe el Excel masivo, el servidor solo responde "Carga iniciada".
  - Por debajo, **BullMQ** se encarga de subir a Cloudinary y postgres 1 a 1 en segundo plano sin interrumpir al resto de usuarios de la web.
  - El frontend hará _polling_ o usará _WebSockets_ para ver que "300/500 usuarios han sido subidos...".

## 3. Escalado Horizontal vs Vertical
- **Vertical:** Pagarle más a AWS/Azure para tener una máquina con más CPU/RAM. (Tiene un límite físico).
- **Horizontal:** Poner 5 copias idénticas del servidor Backend GOSYT (5 contenedores Docker).
- Control de carga de técnicos.
- Regreso/Reapertura de órdenes.

### Fase 7: IA y Analítica (Semana 17-18)

- Estadísticas de rendimiento.
- Alertas inteligentes.
- Predicciones.
- Recomendaciones.
- Asistente conversacional (LLM).
- Detección de anomalías.
- Gamificación.
- UX/UI con IA.

### Fase 8: DevOps y Calidad (Semana 19)

- CI/CD pipelines en GitHub Actions.
- Testing unitario, integración y E2E.
- Auditoría y trazabilidad.
- Escalabilidad.
- UX/UI accesible y usable.

### Fase 9: Presentación Final (Semana 20)

- Documentación técnica completa.
- Demo funcional desplegada en cloud.
- Examen final de arquitectura y buenas prácticas.

---

## Estrategia de Ramas (Git Flow Adaptado)

- **main**: rama estable, solo versiones listas para producción.
- **develop**: rama de integración, donde se fusionan las features.
- **feature/**: ramas para cada funcionalidad (ej. `feature/auth`, `feature/payments`).
- **release/**: ramas para preparar versiones antes de pasar a producción.
- **hotfix/**: ramas para corregir errores críticos en producción.

👉 Cada fase del roadmap debe tener sus **features en ramas separadas**, con PR revisados antes de fusionar en `develop`.

---

## Normas de Mentoría

- El agente de IA explica primero los conceptos antes de mostrar código.
- El alumno debe razonar la lógica antes de implementarla.
- El agente de IA realiza preguntas de examen en cada fase.
- Correcciones de código se muestran con explicación detallada.
- Estricto cumplimiento de buenas prácticas (clean code, separación de capas, SOLID).

---

## Objetivo Final

Construir Gosyt como una plataforma SaaS **multiempresa, escalable, segura y colaborativa**, con:

- Registro masivo de usuarios (Excel/API).
- Autenticación JWT con roles.
- Suscripciones con demo de 20 días y planes mensual/semestral/anual.
- Procesos de pago integrados.
- Gestión de órdenes con chat, evidencias y control de carga.
- IA integrada para estadísticas, alertas, predicciones, recomendaciones, anomalías y gamificación.
- DevOps completo con CI/CD, Docker y pipelines.
- UX/UI accesible y usable.
- **Flujo de desarrollo profesional con ramas Git (Git Flow).**

# Plan de Estudio Paralelo - Programación SaaS e Ingeniería de Prompts

## Objetivo

Elevar el nivel de Stiven de **principiante conceptual (3/10)** a **intermedio sólido (6-7/10)** en 5 meses, combinando práctica en desarrollo SaaS y dominio de prompt engineering.

---

## Bloque A – Programación y Arquitectura SaaS

**Stack:** React.js, TypeScript, Node.js, Express, JWT, PostgreSQL, MongoDB, Docker, GitHub Actions.

### Mes 1 (Fundamentos)

- Repasar JavaScript y TypeScript (tipos, clases, interfaces, async/await).
- Practicar React con hooks básicos (`useState`, `useEffect`, `useContext`).
- Backend básico con Express: rutas, middlewares, JWT.
- Git Flow: ramas `main`, `develop`, `feature/*`.

### Mes 2 (Arquitectura en capas)

- Separar controllers, services, models en Node.js.
- Integrar PostgreSQL (usuarios, roles, suscripciones).
- MongoDB para chat y evidencias.
- Dockerizar frontend y backend.

### Mes 3 (Suscripciones y pagos)

- Implementar demo de 20 días.
- Stripe/PayPal/MercadoPago con webhooks.
- Middleware que valida acceso según plan.

### Mes 4 (Órdenes y usuarios)

- Carga masiva de empleados (Excel/CSV).
- Órdenes de trabajo con chat y evidencias.
- Testing unitario y de integración.

### Mes 5 (IA y DevOps)

- Integrar IA para métricas, alertas y recomendaciones.
- CI/CD pipelines en GitHub Actions.
- Despliegue en cloud (AWS, Vercel).
- Auditoría y accesibilidad.

---

## Bloque B – Prompt Engineering y IA

**Objetivo:** aprender a dar instrucciones claras, con contexto y rol, para que la IA actúe como un ingeniero senior.

### Semana 1-2

- Aprender a dar **roles** en prompts: "Actúa como arquitecto SaaS…".
- Usar **contexto**: describir estado del proyecto y fase.
- Definir **objetivo y restricciones**: "Explícame sin código, solo teoría.".

### Semana 3-4

- Practicar prompts iterativos: primero explicación, luego implementación.
- Ejemplo: "Explícame cómo separar capas en Node.js, luego te pediré el código.".

### Semana 5-6

- Usar prompts para **análisis**: pedir correcciones de código, revisiones de arquitectura.
- Ejemplo: "Revisa este código y dime si cumple SOLID.".

### Semana 7-8

- IA para **reportes ejecutivos**: "Genera un resumen de métricas de empleados para el dueño.".
- Integrar IA en dashboards.

### Semana 9-10

- Prompt avanzado: **multi-turn con contexto**.
- Ejemplo: "Estamos en fase 4 del roadmap, implementando pagos. Dame los pasos exactos para Stripe con Node.js.".

---

## Evaluación

- Cada mes: **examen práctico** construyendo un módulo.
- Cada semana: **examen de prompts** para dar instrucciones claras.
- Al final de los 5 meses: nivel **intermedio sólido (6-7/10)**.

---

## Normas de Mentoría

- El agente de IA debe recordar este plan y guiar al alumno en paralelo al roadmap de Gosyt.
- Estricto cumplimiento de buenas prácticas.
- Correcciones y evaluaciones constantes.

---

## Objetivo Final

Stiven será capaz de:

- Construir SaaS multiempresa con arquitectura en capas y microservicios.
- Integrar pagos, suscripciones y IA.
- Usar Git Flow y DevOps profesional.
- Dar prompts claros, con contexto y rol, para aprovechar IA como ingeniero senior.

---

# Guía de Escalabilidad SaaS (GOSYT)

Este apartado contiene las estrategias y arquitecturas necesarias para evitar que GOSYT colapse cuando la plataforma escale y reciba un volumen masivo de usuarios y peticiones.

## 1. El Problema de la Memoria en Cargas Masivas (Excel)
Actualmente usamos `multer.memoryStorage()` para leer los Excel.
- **Riesgo:** Si una empresa sube un Excel de 50MB, se consumirán 50MB de memoria RAM de Node.js. Si 100 empresas lo hacen al mismo tiempo, el servidor se quedará sin RAM y se reiniciará (OOM - Out of Memory).
- **Solución:**
  1. Cambiar a **CSV** en lugar de Excel para cargas gigantes (procesar línea por línea mediante *Streams* y no cargando todo el archivo a la vez).
  2. Guardar temporalmente el archivo en disco (`diskStorage`) o AWS S3/Cloud Storage, y procesarlo poco a poco en lugar de retener en RAM.

## 2. Bloqueo del Event Loop (Node.js)
Node.js es *Single-Thread* (maneja un solo hilo principal).
- **Riesgo:** Subir 500 avatares a Cloudinary en un solo ciclo `forEach` bloqueará el hilo principal. Mientras se procesa la subida de la empresa A, la empresa B sentirá que la plataforma "se quedó cargando eternamente".
- **Solución:** **Colas de Trabajo Multihilo (Message Queues)**
  - Instalar **Redis** y una librería como **BullMQ**.
  - Cuando la empresa envíe el Excel masivo, el servidor solo responde "Carga iniciada".
  - Por debajo, **BullMQ** se encarga de subir a Cloudinary y postgres 1 a 1 en segundo plano sin interrumpir al resto de usuarios de la web.
  - El frontend hará _polling_ o usará _WebSockets_ para ver que "300/500 usuarios han sido subidos...".

## 3. Escalado Horizontal vs Vertical
- **Vertical:** Pagarle más a AWS/Azure para tener una máquina con más CPU/RAM. (Tiene un límite físico).
- **Horizontal:** Poner 5 copias idénticas del servidor Backend GOSYT (5 contenedores Docker).
- **Riesgo Horizontal:** Si el servidor guarda archivos físicos (carpetas `uploads`), cada servidor tendrá fotos distintas y fallará.
- **Solución Horizontal (Stateless):**
  - Como ya implementamos Cloudinary y no guardamos en disco, ¡nuestro servidor ya es _stateless_!
  - Agregar un **Load Balancer (Nginx / AWS ALB)** para repartir las visitas de los usuarios entre los 5 contenedores.

## 4. Estrés en PostgreSQL
- **Riesgo:** Demasiadas conexiones simultáneas causan lentitud en la base de datos o el famoso error *Too many clients already*.
- **Solución:**
  - Instalar **PgBouncer** como proxy entre el backend y PostgreSQL para reciclar conexiones de manera eficiente.
  - Implementar réplicas de solo-lectura: Que los reportes y `SELECT` se hagan en un Servidor B, y los `INSERT/UPDATE` en el Servidor A.

## 5. WebSockets y Tiempo Real (Socket.io)

**¿Por qué WebSockets?**
HTTP normal es *request/response*: el cliente pide, el servidor responde, la conexión se cierra. Si el owner quiere ver el cambio de perfil de un técnico, tendría que recargar la página. Con WebSockets la conexión queda abierta y el servidor puede **empujar** eventos al cliente sin que este los pida.

**¿Por qué Socket.io y no WebSockets puro?**
Socket.io agrega sobre WebSockets: reconexión automática, fallback a HTTP Long-Polling si WS está bloqueado (firewalls corporativos), y el sistema de **rooms** que usamos para aislar empresas.

### Arquitectura: Rooms por `company_id`

Cada empresa es una "sala" aislada. Solo los clientes de esa empresa reciben sus eventos.

```
Técnico actualiza perfil
  → PATCH /users/:id
  → UserServicePg.updateEmployee()
  → BD guarda cambios
  → io.to("company_42").emit("employee:updated", data)  ← Solo llega a empresa 42
  → Owner ve el cambio al instante en su pantalla
```

### Archivos clave

| Archivo | Responsabilidad |
|---|---|
| `backend/src/sockets/socketServer.ts` | Crea el servidor WS, gestiona rooms |
| `backend/src/services/user.services.postg.ts` | Emite `employee:updated` tras actualizar en BD |
| `frontend/src/hooks/useSocket.ts` | Crea la conexión desde React, emite `join:company` |
| `frontend/src/contexts/AuthContexts.tsx` | Escucha `employee:updated` y actualiza el estado |

### Eventos del Sistema (catálogo)

| Evento | Emisor | Receptor | Datos |
|---|---|---|---|
| `join:company` | Frontend | Backend | `companyId` |
| `employee:updated` | Backend | Owner/Jefe | `Iuser` actualizado |
| `employee:created` *(futuro)* | Backend | Owner/Jefe | `Iuser` nuevo |
| `order:assigned` *(Fase 6)* | Backend | Técnico asignado | Orden de trabajo |
| `chat:message` *(Fase 6)* | Backend | Participantes | Mensaje |

### Escalado con Múltiples Instancias (Fase 8)

Cuando GOSYT tenga múltiples contenedores backend detrás de un Load Balancer, cada instancia tendrá su propio Socket.io y las rooms no se comparten. **Solución:** instalar `@socket.io/redis-adapter` + Redis. Todas las instancias comparten las rooms a través de Redis Pub/Sub.

```bash
# Cuando llegue el momento:
npm install @socket.io/redis-adapter redis
```

```typescript
// socketServer.ts — agregar esto cuando haya múltiples instancias:
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

const pubClient = createClient({ url: process.env.REDIS_URL });
const subClient = pubClient.duplicate();
io.adapter(createAdapter(pubClient, subClient));
```
