# GOSYT - Sistema de Gestión Empresarial

Sistema de gestión empresarial con control de acceso basado en roles (RBAC), desarrollado con MERN stack + TypeScript.

## 🚀 Características Principales

- ✅ Autenticación JWT con refresh tokens
- ✅ Control de acceso basado en roles (RBAC)
- ✅ Gestión completa de empleados
- ✅ Dashboard responsivo con diseño mobile-first
- ✅ Perfil de usuario editable
- ✅ Carga de imágenes con Cloudinary
- ✅ Validación de formularios
- ✅ Notificaciones con SweetAlert2
- ✅ Docker para desarrollo y producción
- ✅ Arquitectura escalable y organizada por features
- ✅ Pagos integrados con Stripe y sistema de suscripciones

## 🛠️ Stack Tecnológico

### Backend

- **Node.js** + **Express**
- **TypeScript**
- **MongoDB** + **Mongoose**
- **JWT** para autenticación
- **Cloudinary** para gestión de imágenes
- **Docker** para containerización
- **PostgreSQL** para gestión de suscripciones
- **Sequelize** para ORM de PostgreSQL
- **Stripe** para pagos
- **Stripe SDK** para procesamiento de pagos

### Frontend

- **React 18** + **TypeScript**
- **Vite** como bundler
- **Tailwind CSS** para estilos
- **Context API** para estado global
- **SweetAlert2** para notificaciones
- **Arquitectura basada en features**

## 📁 Estructura del Proyecto

```
RedConectada/
├── backend/
│   ├── src/
│   │   ├── config/         # Configuración (DB, Cloudinary, etc.)
│   │   ├── controllers/    # Controladores de rutas
│   │   ├── middlewares/    # Middleware (auth, errors)
│   │   ├── models/         # Modelos de Mongoose
│   │   ├── repositories/   # Patrón Repository
│   │   ├── routes/         # Rutas de la API
│   │   ├── services/       # Lógica de negocio
│   │   └── utils/          # Utilidades
│   ├── Dockerfile.dev      # Docker para desarrollo
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # Componentes organizados por feature
│   │   │   ├── common/     # Componentes reutilizables (Button, etc.)
│   │   │   ├── dashboard/  # Componentes del dashboard (Sidebar, Header)
│   │   │   ├── employees/  # Componentes de empleados (EmployeeCard, etc.)
│   │   │   └── forms/      # Componentes de formularios
│   │   ├── config/         # Configuraciones (countries, inputs, etc.)
│   │   ├── contexts/       # Context API (AuthContext)
│   │   ├── features/       # Features organizadas por dominio
│   │   │   └── auth/       # Feature de autenticación
│   │   │       └── pages/  # Páginas de auth (LoginPage)
│   │   ├── hooks/          # Custom Hooks (useAuthApi, useServices)
│   │   ├── layouts/        # Layouts (DashboardLayout)
│   │   ├── pages/          # Páginas principales
│   │   │   └── dashboard/  # Páginas del dashboard
│   │   │       ├── EmployeesPage.tsx
│   │   │       ├── ProfilePage.tsx
│   │   │       └── DashboardHome.tsx
│   │   ├── routes/         # Configuración de rutas (PrivateRoute)
│   │   ├── services/       # Servicios de API
│   │   │   └── api/        # Servicios organizados (auth.service.ts)
│   │   ├── types/          # Tipos TypeScript (auth.d.ts, etc.)
│   │   └── utils/          # Utilidades
│   │       ├── formatters/ # Formateadores (names, index)
│   │       └── http/       # Utilidades HTTP (request.ts)
│   ├── Dockerfile.dev
│   └── package.json
├── docs/                   # 📚 Documentación
│   ├── README.md           # Índice de documentación
│   ├── evaluacion_proyecto.md
│   └── guia_permisos_roles.md
├── docker-compose.dev.yml  # Docker Compose desarrollo
└── docker-compose.yml      # Docker Compose producción
```

## 🚦 Inicio Rápido

### Prerrequisitos

- Docker y Docker Compose instalados
- Node.js 18+ (si ejecutas sin Docker)

### Desarrollo con Docker (Recomendado)

```bash
# Clonar el repositorio
git clone <repository-url>
cd GOSYT

# Iniciar servicios en modo desarrollo
docker-compose -f docker-compose.dev.yml up

# El backend estará en: http://localhost:4000
# El frontend estará en: http://localhost:5173
```

### Desarrollo sin Docker

#### Backend

```bash
cd backend
npm install
cp .env.example .env  # Configurar variables de entorno
npm run dev
```

#### Frontend

```bash
cd frontend
npm install
npm run dev
```

## 🔐 Roles y Permisos

### Admin

- ✅ Gestión completa de empleados
- ✅ Visualización de todas las actividades
- ✅ Gestión de la empresa
- ✅ Gestión de planes

### Jefe

- ✅ Gestión de su equipo
- ✅ Creación de órdenes y tareas
- ✅ Asignación de tareas
- ✅ Visualización de órdenes de su equipo

### Técnico

- ✅ Visualización de sus tareas asignadas
- ✅ Carga de evidencias
- ✅ Actualización de estado de tareas

## 📚 Documentación

Para documentación detallada, consulta la carpeta [`docs/`](./docs/):

- [📊 Evaluación del Proyecto](./docs/evaluacion_proyecto.md) - Análisis completo del proyecto
- [🔒 Guía de Permisos y Roles](./docs/guia_permisos_roles.md) - RBAC y seguridad
- [📖 Índice de Documentación](./docs/README.md) - Todas las guías disponibles

## 🔧 Variables de Entorno

### Backend (.env)

```env

# ─── Servidor ───
PORT=4000
NODE_ENV=development

USERDB=gosyt_user
PASSWORDDB=gosyt_pass
SERVERDB=localhost
DB_HOST=localhost
DB_NAME=testing

JWT_SECRET=testing
TOKEN_SECRET=testing

CLOUD_NAME=testing
API_KEY=testing
API_SECRET=testing

# PostgreSQL
POSTGRES_HOST=postgres
POSTGRES_PORT=5432
POSTGRES_USER=gosyt_user
POSTGRES_PASSWORD=gosyt_pass
POSTGRES_DB=testing

FRONTEND_URL=https://gosyt.vercel.app

#Stripe
STRIPE_SECRET_KEY=sk_testing
STRIPE_WEBHOOK_SECRET=whsec_testing

```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:4000
```

## 🧪 Testing

```bash
# Backend
cd backend
npm test

# Frontend
cd frontend
npm test
```

> **Nota:** El proyecto actualmente no tiene tests implementados. Consulta la [evaluación del proyecto](./docs/evaluacion_proyecto.md) para el roadmap de testing.

## 🚀 Despliegue

### Producción con Docker

```bash
docker-compose up -d
```

### Variables de entorno de producción

Asegúrate de configurar:

- `JWT_SECRET` con un valor seguro
- `MONGO_URI` apuntando a tu base de datos de producción
- `NODE_ENV=production`

## 🤝 Contribuciones

Este es un proyecto de aprendizaje. Las sugerencias y mejoras son bienvenidas.

## 📝 Roadmap

- ✅ **Fase 1:** Setup + TypeScript + Docker
- ✅ **Fase 2:** Autenticación + JWT + Roles
- ✅ **Fase 3:** Suscripciones + Demo 20 días
- ✅ **Fase 4:** Stripe + Webhooks + Panel de pago
- ✅ **Fase 5:** CRUD Usuarios + Bulk Upload
- 🔄 **Fase 6:** Órdenes de Trabajo + Chat (En progreso)
- ⏳ **Fase 6B:** Notificaciones In-App y WhatsApp
- ⏳ **Fase 6C:** Solicitud de Materiales e Inventario
- ⏳ **Fase 3b:** Avisos de Suscripción y correos
- ⏳ **Fase 5b:** Bulk Upsert (Mejora carga masiva)
- ⏳ **Fase 7:** IA y Analítica
- ⏳ **Fase 8:** Gamificación
- ⏳ **Fase 9:** DevOps, Tests E2E, CI/CD y Escalabilidad
- ⏳ **Fase 4b:** Métodos de pago adicionales

## 📄 Licencia

Este proyecto es de código abierto para fines educativos.

## 🙏 Agradecimientos

Desarrollado con el apoyo de IA para aprendizaje y mejora continua.

---

**Versión:** 1.1.0  
**Última actualización:** 2026-01-27  
**Estado:** En desarrollo activo 🚧
