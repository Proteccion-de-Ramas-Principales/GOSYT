# GOSYT - Sistema de Gestión Empresarial

Sistema de gestión empresarial con control de acceso basado en roles (RBAC), desarrollado con MERN stack + TypeScript.

## 🚀 Características Principales

- ✅ Autenticación JWT
- ✅ Control de acceso por roles (Admin, Jefe, Técnico)
- ✅ Gestión de empleados
- ✅ Gestión de órdenes y tareas
- ✅ Sistema de mensajería
- ✅ Carga de evidencias
- ✅ Docker para desarrollo y producción

## 🛠️ Stack Tecnológico

### Backend
- **Node.js** + **Express**
- **TypeScript**
- **MongoDB** + **Mongoose**
- **JWT** para autenticación
- **Docker** para containerización

### Frontend
- **React** + **TypeScript**
- **Vite** como bundler
- **Context API** para estado global
- **SweetAlert2** para notificaciones

## 📁 Estructura del Proyecto

```
GOSYT/
├── backend/
│   ├── src/
│   │   ├── config/         # Configuración (DB, etc.)
│   │   ├── controllers/    # Controladores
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
│   │   ├── components/     # Componentes React
│   │   ├── contexts/       # Context API
│   │   ├── hooks/          # Custom Hooks
│   │   ├── pages/          # Páginas
│   │   ├── utils/          # Utilidades
│   │   └── types/          # Tipos TypeScript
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
- ✅ Creación de órdenes y tareas
- ✅ Visualización de todas las actividades
- ✅ Gestión de la empresa

### Jefe
- ✅ Gestión de su equipo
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
PORT=4000
MONGO_URI=mongodb://mongo:27017/gosyt
JWT_SECRET=tu_secreto_super_seguro_aqui
NODE_ENV=development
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

### Prioridad Alta
- [ ] Implementar testing (Jest + Supertest)
- [ ] Agregar validación con Zod
- [ ] Mejorar manejo de errores en frontend

### Prioridad Media
- [ ] Documentación de API con Swagger
- [ ] Logging con Winston
- [ ] Monitoring con Sentry

### Prioridad Baja
- [ ] Caching con Redis
- [ ] CI/CD con GitHub Actions
- [ ] Analytics de uso

## 📄 Licencia

Este proyecto es de código abierto para fines educativos.

## 🙏 Agradecimientos

Desarrollado con el apoyo de IA para aprendizaje y mejora continua.

---

**Versión:** 1.0.0  
**Última actualización:** 2025-11-25
