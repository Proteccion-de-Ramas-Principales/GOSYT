# 🧠 GOSYT: ¿Cómo se conecta todo? (Guía Maestra de Arquitectura)

Para que puedas ser un desarrollador Full-Stack independiente en GOSYT, debes entender el "Viaje de los Datos". Todo en esta plataforma sigue el mismo circuito (Loop) exacto.

Si entiendes este circuito, **puedes programar cualquier fase futura (6, 7, 8 o 9)** sin perderte.

---

## 🔁 El Circuito de Vida de una Petición (The Request Lifecycle)

Cada vez que un usuario hace clic en un botón (ej. "Crear Orden"), la información viaja por **6 estaciones de peaje** antes de volver al usuario.

### 1️⃣ Estación 1: Frontend (El Gancho)
El usuario llena un formulario en React. 
- Usamos React Hook Form y Zod (opcional en frontend) para validar que no haya campos vacíos.
- Llamamos a nuestro hook personalizado: `const result = await api.post('/orders', data);`.

### 2️⃣ Estación 2: El Router + Middlewares (El Portero)
La petición HTTP llega al servidor de Node.js `workOrder.routes.ts`.
- **Portero 1 (Helmet/CORS):** ¿Viene de `app.gosyt.com`? Sí, pasa.
- **Portero 2 (`authLimiter`):** ¿Ha hecho 100 peticiones en 15 minutos? No, pasa.
- **Portero 3 (`AuthenticateToken`):** Lee el Header `Authorization: Bearer <token>`. ¿El token es válido? Sí. **(Aquí extrae el `companyId` y el `role`)**.
- **Portero 4 (`VerifyRole`):** ¿El rol es 'Dueño' o 'Jefe'? Sí, pasa.
- **Portero 5 (`validate(ZodSchema)`):** ¿El body trajo el título y descripción? Sí, pasa.

### 3️⃣ Estación 3: El Controller (El Recepcionista)
Llega a `workOrder.controller.ts`.
- El controller **NO TIENE LÓGICA DE NEGOCIO**. Su único trabajo es recibir el paquete del Portero y dárselo al Gerente (Service).
- `const newOrder = await workOrderService.createWorkOrder(req.body, req.user);`
- Espera a que el Gerente termine, y le responde al Frontend HTTP 201 (Created).

### 4️⃣ Estación 4: El Service (El Gerente del Negocio)
Llega a `workOrder.service.ts`. Aquí vive la **INTELIGENCIA**.
- Verifica reglas de negocio: "¿Este jefe de verdad pertenece a la empresa de la que manda datos?".
- Le dice al Archivista (Repository): "Guárdame esta orden en la base de datos".
- Llama a otros servicios si es necesario: *"Oye `notificationService`, dile al técnico por WhatsApp que le llegó trabajo"*.
- Llama a WebSockets: *"Oye `socketServer`, avisa a la sala `company_42` que hay nueva orden"*.

### 5️⃣ Estación 5: El Repository (El Archivista ciego)
Llega a `workOrderRepository.pg.ts`.
- El repositorio **NO SABE DE HTTP, NI DE ROLES, NI DE USUARIOS**.
- Solo sabe hablar lenguaje SQL (a través de Sequelize).
- `return await WorkOrder.create(data);`

### 6️⃣ Estación 6: Reversazo al Frontend y Reactividad
El Frontend recibe el JSON con la nueva orden.
Al mismo tiempo, mediante Socket.io, el componente `<OrdersList />` de otro usuario conectado recibe el evento mágico y actualiza su estado.

---

## 🔌 ¿Cómo se conectan las 3 Bases de Datos?

GOSYT usa 3 bases de datos, cada una para lo que es mejor.

| Base de Datos | Para qué sirve | Cómo se conecta a Node.js |
|---|---|---|
| **PostgreSQL** | Relaciones fuertes (Usuarios, Órdenes, Pagos) | Vía **Sequelize ORM**. Aquí creamos Tablas y Foreign Keys estandarizadas. |
| **MongoDB** | Mensajes de Chat, Logs, Analítica | Vía **Mongoose**. Ideal porque los mensajes de chat crecen infinito y no tienen foreign keys complejas. |
| **Redis** | Colas de trabajo, WebSockets (Escalado) | Vía **BullMQ** y **redis-adapter**. Actúa como memoria RAM compartida entre varios servidores. |

---

## 🧩 La Regla de Oro del Desarrollador GOSYT

Para implementar cualquier característica (Ej. Gamificación, Órdenes, Avisos), **tienes que recorrer el circuito al revés** (De la BD hacia el Frontend):

1. **Modelos:** Crea las tablas de la base de datos en `models/`. (¿Qué voy a guardar?)
2. **Repository:** Construye los métodos básicos de consulta en `repositories/`. (¿Cómo lo guardo/leo?)
3. **Service:** Escribe la lógica de negocio en `services/`. (¿Qué reglas aplican antes de guardar?)
4. **Controller y Routes:** Expón el API en `controllers/` y `routes/`. (¿Por qué URL accederé?)
5. **Frontend Hook:** Crea un `useFeature.ts` en React. (¿Cómo pido los datos al backend?)
6. **Frontend UI:** Crea el componente visual. (¿Cómo lo ve el usuario?)

> **En las guías Prácticas (practica-faseX-...) aplicaremos este circuito PASO A PASO con // TODO: explícitos.**
