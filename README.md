# GOSYT — Plataforma de Gestión de Órdenes de Trabajo

> Plataforma SaaS multiempresa para la **gestión profesional de órdenes de trabajo**: asignación de técnicos, líderes de cuadrilla, alertas de vencimiento, evidencias fotográficas, chat en tiempo real, materiales, costos y asistencia.  
> **Público Objetivo del MVP:** Ingenieros, jefes de mantenimiento y empresas privadas de servicios técnicos e instalaciones.

---

## 📌 Documentación Rápida

| Para qué | Consulta |
|---|---|
| 🤖 **Reglas para IA y desarrolladores** | [`AGENTS.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/AGENTS.md) |
| 📚 **Mapa completo de documentación** | [`docs/INDICE_DOCUMENTACION.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/docs/INDICE_DOCUMENTACION.md) |
| 🚀 **Cómo probar la Demo del MVP** | [`docs/MVP_DEMO.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/docs/MVP_DEMO.md) |
| 🗺️ **Hoja de Ruta y Fases (MVP-F0 a MVP-F11)** | [`ROADMAP_IMPLEMENTACION.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/ROADMAP_IMPLEMENTACION.md) |
| ✅ **Estado real del código implementado** | [`SETUP_COMPLETED.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/SETUP_COMPLETED.md) |
| 🤝 **Flujo de trabajo Git y Conventional Commits** | [`CONTRIBUTING.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/CONTRIBUTING.md) |

---

## 🚀 Características Principales del MVP

- ✅ **Gestión de Órdenes de Trabajo:** Creación, asignación múltiple de técnicos y seguimiento de estados (`pendiente`, `asignada`, `en_progreso`, `completada`, `cancelada`).
- ✅ **Dashboard Responsive Adaptable:** Vista en tabla completa para monitores de escritorio y tarjetas compactas optimizadas para móviles y tablets.
- ✅ **Filtros Táctiles y Buscador Debounced:** Filtrado instantáneo por texto, estado o prioridad sin recargas de página.
- ✅ **Control de Acceso Basado en Roles (RBAC):** Perfiles definidos para `owner`, `supervisor`/`jefe`, `tecnico` y `superadmin`.
- ✅ **Autenticación Robusta:** JWT con Refresh Token y aislamiento de datos a nivel de fila por empresa (`companyId`).
- ✅ **Gestión de Empleados:** Carga individual con fotos en Cloudinary y carga masiva desde Excel con validación de cupos de suscripción.
- ✅ **Planes y Suscripciones:** Demo automática de 20 días y pagos en línea con Stripe Checkout & Webhooks.
- 🟡 **Comunicación y Evidencias (En integración):** Chat en tiempo real con MongoDB/Socket.io y galería de fotografías por orden.

---

## 🛠️ Stack Tecnológico

| Capa | Tecnologías |
|---|---|
| **Frontend** | React 18, Vite 7, TypeScript, Tailwind CSS v4, DaisyUI 5, TanStack Query v5, Lucide Icons, Vitest |
| **Backend** | Node.js, Express, TypeScript, Sequelize-TS (PostgreSQL 16), Mongoose (MongoDB 4.4), Socket.io, JWT, Jest |
| **Almacenamiento** | Multer en memoria → Cloudinary (imágenes y evidencias) |
| **Infraestructura** | Docker Compose (`postgres:16`, `mongo:4.4`, `nginx`, `backend`), GitHub Actions CI/CD |

---

## 🚦 Guía Rápida para Levantar el Proyecto

### Opción 1: Con Docker Compose (Recomendada)

```bash
# 1. Clonar el repositorio
git clone https://github.com/Proteccion-de-Ramas-Principales/GOSYT.git
cd GOSYT

# 2. Configurar variables de entorno (backend/.env y frontend/.env)
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 3. Levantar los contenedores en segundo plano
docker compose -f docker-compose.dev.yml up -d
```
- **Frontend:** [http://localhost:5173](http://localhost:5173)
- **Backend API:** [http://localhost:4000](http://localhost:4000)

### Opción 2: Ejecución Local

```bash
# Backend
cd backend && pnpm install && pnpm run dev

# Frontend (en otra terminal)
cd frontend && pnpm install && pnpm run dev
```

Para una guía detallada de pruebas de la demo, consulta [`docs/MVP_DEMO.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/docs/MVP_DEMO.md).

---

## 🧪 Comandos de Validación de Calidad

```bash
# Frontend (TypeScript, Linter y Pruebas Unitarias)
cd frontend
pnpm lint
pnpm build
pnpm test -- --run

# Backend (Compilación TypeScript y Pruebas)
cd backend
pnpm build
pnpm test
```

---

## 🤝 Reglas de Contribución y Ramas

1. `main`: **SOLO CÓDIGO ESTABLE.** Protegida. Solo recibe merges aprobados para producción.
2. `develop`: **RAMA DE INTEGRACIÓN ACTIVA.** Todo el desarrollo se integra aquí.
3. **Ramas por fase:** Crear siempre a partir de `develop` con el formato `feat/mvp-fNN-<nombre>` (ejemplo: `feat/mvp-f01-arquitectura`).
4. **Commits en español:** Seguir la convención `tipo(ámbito): descripción en minúscula y sin tilde final`.

Consulta todos los detalles en [`CONTRIBUTING.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/CONTRIBUTING.md).
