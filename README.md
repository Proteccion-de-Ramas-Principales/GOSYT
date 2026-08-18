# GOSYT - Sistema de Gestión de Órdenes de Trabajo

GOSYT es una plataforma web integral diseñada para la **gestión de órdenes de trabajo en operaciones de campo, mantenimiento y construcción**. Facilita la coordinación entre equipos al permitir el seguimiento de tareas, captura de evidencias en tiempo real, pedidos de materiales y fomento del desempeño a través de mecánicas de gamificación. 

Desarrollada bajo una arquitectura robusta, cuenta con un sólido control de acceso basado en roles (RBAC) y un diseño *mobile-first* optimizado para el uso técnico en el terreno.

---

## 🚀 Características Principales

- ✅ **Gestión de Órdenes de Trabajo:** Creación, asignación y seguimiento en tiempo real.
- ✅ **Evidencias en Terreno:** Carga de fotografías y actualizaciones de estado desde dispositivos móviles.
- ✅ **Control de Acceso Basado en Roles (RBAC):** Perfiles definidos para Admin, Jefe y Técnico.
- ✅ **Autenticación Segura:** Implementación de JWT con *refresh tokens*.
- ✅ **Dashboard Administrativo:** Gestión completa de empleados y métricas de desempeño.
- ✅ **Pagos y Suscripciones:** Integración con Stripe para gestionar los planes de la empresa.
- ✅ **Despliegue y Desarrollo Containerizado:** Configuración completa con Docker.

---

## 🛠️ Arquitectura y Stack Tecnológico

GOSYT está desarrollado utilizando el stack MERN ampliado con TypeScript para mayor seguridad y escalabilidad.

### Backend
- **Core:** Node.js + Express + TypeScript
- **Bases de Datos:** 
  - MongoDB + Mongoose (Chat, evidencias, lead)
  - PostgreSQL + Sequelize (Suscripciones, Datos principales)
- **Seguridad:** JWT (JSON Web Tokens)
- **Almacenamiento de Archivos:** Cloudinary
- **Pagos:** Stripe API & SDK

### Frontend
- **Core:** React 18 + TypeScript + Vite
- **Estilos e Interfaz:** Tailwind CSS (Arquitectura Mobile-First)
- **Estado Global:** Context API
- **Notificaciones:** SweetAlert2

### DevOps
- **Containerización:** Docker & Docker Compose

---

## 🚦 Guía Paso a Paso: Clonar e Instalar Localmente

> [!NOTE]
> Para una guía técnica detallada de la arquitectura híbrida (Local - Staging - Producción), la estrategia de base de datos y flujos de CI/CD, consulta la [Guía de Contribución y Desarrollo Técnico (CONTRIBUTING.md)](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/CONTRIBUTING.md).

Sigue estos pasos para levantar el proyecto en tu máquina local. Se recomienda usar Docker para asegurar la compatibilidad del entorno entre todos los miembros del equipo.

### Prerrequisitos
- [Git](https://git-scm.com/)
- [Docker](https://www.docker.com/) y Docker Compose
- (Opcional) Node.js 18+ si deseas ejecutar sin Docker.

### Paso 1: Clonar el repositorio
```bash
git clone <URL_DEL_REPOSITORIO>
cd GOSYT
```

### Paso 2: Configurar las Variables de Entorno
Crea los archivos `.env` en las carpetas correspondientes usando los ejemplos proporcionados. **Pide las credenciales reales de desarrollo al Líder Técnico.**

**En `backend/`:**
```bash
cd backend
cp .env.example .env
```
Abre `.env` y completa los valores.

**En `frontend/`:**
```bash
cd ../frontend
cp .env.example .env
```
Asegúrate de que `VITE_API_URL=http://localhost:4000`

### Paso 3: Levantar el Proyecto (Con Docker - Recomendado)
Regresa a la raíz del proyecto. Asegúrate de tener Docker Desktop abierto y ejecuta:
```bash
docker-compose -f docker-compose.dev.yml up --build
```
- **Backend:** Disponible en `http://localhost:4000`
- **Frontend:** Disponible en `http://localhost:5173`

---

## 📁 Estructura de Carpetas de la App

El proyecto se divide en dos grandes bloques: Backend (API) y Frontend (Cliente).

```text
GOSYT/
├── backend/
│   ├── src/
│   │   ├── config/         # Configuración de base de datos, Stripe, Cloudinary
│   │   ├── controllers/    # Lógica de manejo de peticiones HTTP
│   │   ├── middlewares/    # Interceptores (Auth, manejo de errores)
│   │   ├── models/         # Modelos de bases de datos (MongoDB/Mongoose)
│   │   ├── repositories/   # Capa de acceso a datos (Patrón Repository)
│   │   ├── routes/         # Definición de endpoints de la API
│   │   ├── services/       # Lógica de negocio core
│   │   └── sockets/        # Lógica de WebSockets (tiempo real)
│   └── Dockerfile.dev      # Configuración de Docker para backend
│
├── frontend/
│   ├── src/
│   │   ├── components/     # Componentes visuales reutilizables
│   │   ├── contexts/       # Estados globales (AuthContext, SocketContext)
│   │   ├── features/       # Módulos organizados por dominio (auth, dashboard)
│   │   ├── hooks/          # Custom hooks de React (useSocket, useAuth)
│   │   ├── layouts/        # Envoltorios de páginas
│   │   ├── pages/          # Vistas principales de la aplicación
│   │   ├── routes/         # Enrutamiento protegido y público
│   │   ├── services/       # Conexiones con la API del backend
│   │   └── utils/          # Funciones de apoyo para el cliente
│   └── Dockerfile.dev      # Configuración de Docker para frontend
│
└── docker-compose.dev.yml  # Orquestación de servicios en desarrollo
```

---

## 🤝 Reglas de Contribución para el Equipo

> [!TIP]
> Tienes detalles completos sobre la política de Pull Requests, convenciones de nomenclatura de ramas y el ciclo automatizado de CI/CD en la [Guía de Contribución y Desarrollo Técnico (CONTRIBUTING.md)](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/CONTRIBUTING.md).

Para mantener el orden y asegurar la calidad del código para la presentación del SENA, el equipo seguirá un flujo de trabajo estructurado basado en **Git Flow**:

1. **Ramas Principales:**
   - `main`: **SOLO CÓDIGO ESTABLE.** Esta rama está protegida. Refleja lo que se presentará en la sustentación.
   - `develop`: **RAMA DE INTEGRACIÓN.** Todo el desarrollo activo se une aquí. Todos deben basar sus nuevas tareas en esta rama.

2. **Crear una Rama de Trabajo:**
   Nunca trabajes directamente en `develop` o `main`. Crea tu propia rama a partir de `develop`:
   ```bash
   git checkout develop
   git pull origin develop
   git checkout -b feature/nombre-de-tu-tarea
   # Ejemplo: git checkout -b feature/login-ui
   ```

3. **Commits Claros:**
   Haz commits descriptivos:
   ```bash
   git commit -m "feat: agrega formulario de login"
   git commit -m "fix: corrige error de validación"
   ```

4. **Subir Cambios y Crear Pull Request (PR):**
   ```bash
   git push origin feature/nombre-de-tu-tarea
   ```
   Ve a GitHub y crea un **Pull Request** hacia `develop`. 
   **Importante:** Un PR requiere revisión de código (Code Review) en equipo antes de ser fusionado.

5. **Mantenerse Actualizado:**
   Si hay cambios nuevos en `develop`, actualiza tu rama:
   ```bash
   git pull origin develop
   ```

---

*Desarrollado con dedicación para el proyecto de sustentación del SENA.*
