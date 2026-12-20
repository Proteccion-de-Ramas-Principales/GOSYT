# GA8-220501096-AA1-EV02 - Módulos integrados

## 1. Portada / Encabezado
* **Título de la evidencia:** GA8-220501096-AA1-EV02 - Módulos integrados
* **Nombre del Proyecto:** GOSYT (Gestión de Órdenes de Servicio y Tareas)
* **Datos del Aprendiz:** [Dabinson Stiven Felix Alvis]
* **Ficha:** [3235901]
* **Centro de Formación:** [SENA]
* **Instructor:** [Carlos Alberto Fuel Tulcan]
* **Fecha:** 21 de Agosto de 2026

---

## 2. Introducción
La presente entrega técnica tiene como objetivo documentar y demostrar el criterio de evaluación: *"Integra los módulos del software de acuerdo con los propósitos del sistema"*. En GOSYT, se ha desarrollado una arquitectura backend escalable orientada a multitenancy (multi-empresa). En esta evidencia se expone la conexión funcional entre los módulos de **Empresas (Companies)**, **Usuarios (Técnicos/Jefes)**, y **Órdenes de Trabajo (WorkOrders)**, así como su integración en tiempo real mediante **WebSockets**.

---

## 3. Ítem 1 - Módulos codificados y documentados

### Tabla de Integración de Módulos
| Módulo Origen | Responsabilidad | Entrada | Salida | Conexión / Módulo Destino |
| :--- | :--- | :--- | :--- | :--- |
| **Auth/Users** | Gestionar JWT y acceso | Credenciales (email, pass) | Token JWT + Datos Perfil | Provee la identidad `creadoPorId` y `companyId` para todos los submódulos. |
| **WorkOrder** | Ciclo de vida de órdenes | Título, descripción, prioridad | Orden persistida + WebSockets | Conecta con **Company** y **Users** (asignaciones 1:N y N:M). |
| **Company** | Multitenancy | Datos de empresa | Perfil de empresa | Filtra los datos de WorkOrders (Aislamiento). |

### Punto de Integración: Relaciones a Nivel de Base de Datos
Las llaves foráneas y relaciones complejas (1:N y N:M) se configuran en el modelo usando `sequelize-typescript`. A continuación, un extracto real de la conexión de las Órdenes de Trabajo en nuestro archivo `backend/src/models/postgreSQL/WorkOrder.pg.ts`:

```typescript
// ── Relación con la empresa (multitenancy) 
@ForeignKey(() => CompanyPg)
@AllowNull(false)
@Column(DataType.INTEGER)
companyId!: number;

@BelongsTo(() => CompanyPg)
company!: CompanyPg;

// ── Quién creó la orden (owner o jefe) 
@ForeignKey(() => UserPg)
@AllowNull(false)
@Column(DataType.INTEGER)
creadoPorId!: number;

// ── Técnicos asignados (Muchos a Muchos) 
@BelongsToMany(() => UserPg, () => WorkOrderTechnicianPg)
tecnicos!: UserPg[];
```

### Integración validada por regla de negocio
Al intentar asignar técnicos a una orden, GOSYT verifica la existencia cruzada de la Orden y la Empresa correspondiente, validando el ecosistema completo y mutando automáticamente el estado de la orden. (Extracto de `backend/src/services/postgreSQL/workOrder.service.ts`):

```typescript
// Asignar técnicos (Múltiples)
async assignTechnicians(orderId: number, tecnicoIds: number[], companyId: number, actorId?: number) {
    // 1: verificar que la orden y empresa existen
    const existOrder = await workOrderRepository.findById(orderId, companyId)
    const existCompany = await companyRepositoryPg.findById(companyId);

    if (!existOrder) throw NotFound("No se encontro la orden");
    if (!existCompany) throw NotFound("No se encontro la empresa");

    // 2: Asignar técnicos en BD (ahora recibe un array)
    const updated = await workOrderRepository.assignTechnicians(orderId, tecnicoIds, companyId);

    // 2.1: Si la orden estaba "pendiente", cambiar automáticamente a "asignada"
    if (updated && updated.estado === 'pendiente' && tecnicoIds.length > 0) {
        await workOrderRepository.updateStatus(orderId, companyId, 'asignada');
        updated.estado = 'asignada';
    }

    // 3: Emitir evento WebSocket a la sala de la empresa
    try {
        getIO().to(`company_${companyId}`).emit('order:assigned', { order: updated, actorId });
    } catch {
        console.warn('⚠️ WebSocket no disponible');
    }
    // ...
}
```

---

## 4. Ítem 2 - Documento técnico del sistema

### Flujo de Información
El recorrido de una petición en GOSYT sigue este patrón:
1. El cliente (React) emite un HTTP request usando un JWT Bearer.
2. Express procesa la petición y valida el JWT (Middleware).
3. El **Controller** extrae el `companyId` del token para asegurar aislamiento (Multitenancy).
4. El **Service** aplica la regla de negocio (validando consistencia de datos).
5. El **Repository** interactúa con PostgreSQL vía Sequelize ORM.
6. El Service emite un evento `Socket.io` al cuarto `company_${companyId}` si aplica, y se retorna respuesta HTTP al cliente.

### Tecnologías Reales (Extraídas de package.json)
| Capa | Tecnología / Paquete | Versión Real del Proyecto | Propósito |
| :--- | :--- | :--- | :--- |
| Frontend | React | ^19.2.7 | UI Declarativa y Componentes |
| Frontend | Vite | ^7.3.5 | Empaquetador y HMR |
| Frontend | Tailwind CSS | ^4.3.0 | Estilos utilitarios de UI |
| Backend | Express JS | ^4.22.2 | Servidor REST API |
| Backend | Sequelize | ^6.37.8 | ORM de PostgreSQL |
| Backend | Socket.io | ^4.8.3 | WebSockets Bidireccionales |
| Pruebas | Vitest / Jest | ^4.1.8 / ^30.4.2 | Testing unitario e integración |

### Limitaciones Conocidas / Hallazgos
- **Variables de Entorno**: La coexistencia entre Docker y ambientes de desarrollo local requiere especial atención a los hosts (`localhost` vs nombres de servicios en la red de docker como `postgres_db`).
- **WebSockets**: La emisión falla silenciosamente si el cliente se desconecta; las excepciones de `getIO()` se envuelven en un `try-catch` para no bloquear el flujo HTTP.

---

## 5. Ítem 3 - Ambiente de desarrollo y pruebas

### Herramientas
* **Editor**: Visual Studio Code (Workspace recomendado en `.vscode`).
* **Runtime**: Node.js v24.x
* **Base de Datos**: PostgreSQL / MongoDB (Dockerizados).
* **Gestor de Paquetes**: PNPM.

### Extracto de Configuración de Entorno (Docker / `.env`)
```env
# Backend .env configuration map
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_USER=gosyt_user
DB_PASSWORD=secret
DB_NAME=gosyt_db
JWT_SECRET=super_secret_key
```

### Pasos para Levantar el Entorno Local
1. `pnpm install` en la raíz (usa `pnpm-workspace.yaml`).
2. Levantar servicios: `docker-compose -f docker-compose.dev.yml up -d`
3. Iniciar backend: `cd backend && pnpm run dev`
4. Iniciar frontend: `cd frontend && pnpm run dev`

*Estado de pruebas:* Se ejecutan pruebas unitarias utilizando el comando `pnpm test` (integrado con Jest y Vitest) y pruebas manuales usando Postman o ThunderClient para verificar la integridad de las llaves foráneas y el multitenancy.

---

## 6. Ítem 4 - Código por control de versiones

* **Enlace al Repositorio:** [https://github.com/Proteccion-de-Ramas-Principales/GOSYT]
* **Frecuencia Recomendada:** Commits granulares referenciando el ID de tarea (ej: `feat(work-order): validacion N:M con técnicos`).

**Extracto de `.gitignore` (Backend):**
```text
node_modules/
dist/
.env
uploads/
coverage/
```

---

## 7. Ítem 5 - Acta de pruebas y aceptación

### Plan de Pruebas Manuales (Integración de Módulos)
| ID | Caso de Prueba | Datos de Entrada | Resultado Esperado | Obt./Estado |
| :--- | :--- | :--- | :--- | :--- |
| INT-01 | Crear Orden ligada a Empresa | POST `/gosyt/orders` (companyId en JWT) | HTTP 201. Orden creada en BD con foreign key a `companyId`. | Exitoso ✅ |
| INT-02 | Asignar Técnicos (N:M) | PATCH `/gosyt/orders/:id/assign` | Técnico asignado, cambia estado a 'asignada'. Dispara WebSocket. | Exitoso ✅ |
| INT-03 | Aislamiento de Empresa | GET `/gosyt/orders/company` (company A) | Retorna solo órdenes con `companyId = A`, ocultando la B. | Exitoso ✅ |

* **Hallazgos:** La integridad referencial funciona correctamente previniendo que un técnico inexistente sea insertado por el ORM.

---

## 8. Acta de Aceptación

**Proyecto:** GOSYT - Gestión de Órdenes de Servicio y Tareas.
**Resultado Global:** Se da por cumplido el criterio de integración. La arquitectura modular responde consistentemente en flujos HTTP y en eventos WebSocket.
**Salvedades:** Queda pendiente la automatización de la integración continua (CI/CD) para despliegues a los entornos SaaS.

**Firmas:**

_____________________________ 
**Elabora y entrega (aprendiz): Dabinson Stiven Felix Alvis** 

_____________________________
**Instructor SENA: Carlos Alberto Fuel Tulcan**

---

## 9. Anexos
1. Repositorio de código fuente [https://github.com/Proteccion-de-Ramas-Principales/GOSYT]
2. Capturas de pantalla de la ejecución de `pnpm dev`.
3. Diagrama Entidad-Relación (PostgreSQL) demostrando las Foreign Keys.
4. (Opcional) Export del workspace de Postman con las colecciones integradas.
