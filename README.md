# GOSYT — Plataforma de Gestión de Órdenes de Trabajo

> Plataforma SaaS multiempresa para gestionar **órdenes de trabajo**: técnicos, líderes de cuadrilla, alertas SLA, notificaciones, chat en tiempo real, evidencias fotográficas, materiales, costos y asistencia.
> **Público objetivo del MVP:** ingenieros, jefes de mantenimiento y empresas privadas de servicios técnicos.

---

## 📌 Documentación Rápida

| Para qué | Consulta |
|---|---|
| 📚 **Centro de documentación (Empieza aquí)** | [`docs/README.md`](docs/README.md) |
| 🚀 **Instalación local y Docker** | [`docs/00-empezar-aqui/02-instalacion-local.md`](docs/00-empezar-aqui/02-instalacion-local.md) |
| ✅ **Estado real del código hoy** | [`docs/01-estado-actual/ESTADO_PROYECTO.md`](docs/01-estado-actual/ESTADO_PROYECTO.md) |
| 🗺️ **Hoja de ruta y fases (`MVP-F0` a `MVP-F12`)** | [`docs/03-roadmap/ROADMAP.md`](docs/03-roadmap/ROADMAP.md) |
| 🛠️ **Guías para construir fases sin IA** | [`docs/05-fases/README.md`](docs/05-fases/README.md) |
| 🤝 **Flujo Git y Conventional Commits** | [`CONTRIBUTING.md`](CONTRIBUTING.md) |
| 🤖 **Reglas para asistentes de IA** | [`AGENTS.md`](AGENTS.md) |

---

## 🛠️ Stack Tecnológico

| Capa | Tecnologías |
|---|---|
| **Frontend** | React 18, Vite 7, TypeScript, Tailwind CSS v4, DaisyUI 5, TanStack Query v5, Lucide, Vitest |
| **Backend** | Node.js 24, Express, TypeScript, Sequelize-TS (PostgreSQL 16), Mongoose (MongoDB 4.4), Socket.io, JWT, Jest |
| **Archivos** | Multer en memoria → Cloudinary |
| **Infraestructura** | Docker Compose (`postgres:16`, `mongo:4.4.29`, `nginx`, `backend`), GitHub Actions CI/CD |

---

## 🚦 Arranque rápido

```bash
# 1. Instalar dependencias (monorepo pnpm)
pnpm install

# 2. Copiar plantillas de entorno (ver detalles en docs/00-empezar-aqui/02-instalacion-local.md)
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 3. Levantar PostgreSQL y MongoDB en Docker
docker compose -f docker-compose.dev.yml up -d postgres mongo

# 4. Iniciar backend y frontend (en dos terminales)
cd backend && pnpm run dev
cd frontend && pnpm run dev
```

- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:4000`
- **Cuentas demo sembradas:** `superadmin@gosyt.com`, `owner@gosyt.com`, `jefe@gosyt.com`, `tecnico@gosyt.com` (contraseña `Password123`).

---

## 🧪 Comandos de validación

```bash
# Frontend
cd frontend && pnpm lint && pnpm build && pnpm test -- --run

# Backend
cd backend && pnpm build && pnpm test
```
