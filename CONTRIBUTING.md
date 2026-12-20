# Guía de Contribución y Desarrollo Técnico — GOSYT

Bienvenido al equipo de desarrollo de **GOSYT**. Este documento ha sido diseñado por la arquitectura de software del proyecto para servir como la única fuente de verdad para la inducción de nuevos desarrolladores (*onboarding*), la configuración del entorno local y las convenciones del equipo de ingeniería.

---

## 1. Visión General de la Infraestructura Híbrida (la Torre-servidor físico y los contenedores de Docker)

GOSYT opera bajo un modelo de infraestructura híbrida dividido en tres entornos lógicos bien diferenciados. Este esquema asegura una transición fluida desde la primera línea de código en local hasta el despliegue final en la nube.

```mermaid
graph TD
    Local[1. Entorno Local] -->|PR a develop + CI/CD| Staging["2. Staging (La Torre - On-Premise)"]
    Staging -->|Aprobación a main + CD| Prod["3. Producción (Vercel + Railway + Atlas)"]
```

| Entorno | Propósito | Hosting / Infraestructura | Bases de Datos |
| :--- | :--- | :--- | :--- |
| **1. Local (Desarrollo)** | Trabajo del día a día del desarrollador. Rápido, interactivo y con *hot reload*. | Laptop del desarrollador (Node.js + Vite/Express) | Contenedores locales Docker |
| **2. Staging / Pruebas ("La Torre")** | Servidor de integración continua y demo para control de calidad. Simulación de producción real. | Servidor *on-premise* físico local (Torre antigua bajo SSH/Tailscale) | MongoDB (4.4.29) & PostgreSQL locales en Docker |
| **3. Producción (La Nube)** | Entorno final para usuarios y clientes de producción. | **Frontend:** Vercel<br>**Backend:** Railway | **Relacional:** PostgreSQL (Railway)<br>**No Relacional:** MongoDB Atlas |

---

## 2. Filosofía de Desarrollo Local (Ligero y Eficiente)

Para proteger la capacidad de procesamiento de las computadoras del equipo y maximizar la velocidad de desarrollo, seguimos un enfoque **Híbrido de Desarrollo**:

```mermaid
flowchart LR
    subgraph Host ["💻 Laptop del Desarrollador (Host OS)"]
        FE["React (pnpm dev)"]
        BE["Node.js (pnpm dev)"]
    end
    subgraph DockerContainer ["🐳 Docker Desktop"]
        PostgresDB[("PostgreSQL 16")]
        MongoDB[("MongoDB 4.4.29")]
    end
    FE -->|API / Sockets| BE
    BE -->|Query localhost:5432| PostgresDB
    BE -->|Query localhost:27017| MongoDB
```

* **Las Bases de Datos corren en Docker:** No debes instalar motores locales de PostgreSQL o MongoDB en tu sistema operativo principal. Los contenedores de Docker garantizan que todos los desarrolladores ejecuten exactamente las mismas versiones de base de datos (`postgres:16` y `mongo:4.4.29`) de forma aislada, evitando problemas de configuración de servicios locales y colisiones de puertos.
* **Las Aplicaciones corren nativas en el Host:** El frontend (React + Vite) y el backend (Express + Node.js) se ejecutan directamente en la terminal de tu computadora con `pnpm dev`. Esto evita el consumo excesivo de memoria RAM y CPU que representaría compilar e instanciar constantemente imágenes Docker durante la escritura de código, permitiendo además un Hot Reload instantáneo.

---

## 3. Estrategia de MongoDB y Plan de Escalamiento

La gestión de la base de datos no relacional (encargada de evidencias, chats y logs) requiere un cuidado especial debido a limitaciones del procesador de nuestro servidor de Staging ("La Torre").

### 3.1. Versión Estándar Actual (`mongo:4.4.29`)
Actualmente, el proyecto utiliza la versión `mongo:4.4.29` en el entorno de desarrollo y pruebas. 

> [!IMPORTANT]
> **Regla de oro del equipo:** Ningún desarrollador debe cambiar la versión de la imagen de MongoDB en su archivo de configuración de Docker Compose local. La CPU de "La Torre" (nuestro servidor de Staging) no soporta el conjunto de instrucciones **AVX** (Advanced Vector Extensions), las cuales son un requisito obligatorio a partir de MongoDB 5.0. Mantener la versión `4.4.29` garantiza que Staging funcione estable a un costo de infraestructura de $0.

---

### 3.2. Plan de Escalamiento Futuro (Transición a Mongo 7.0+)

Cuando el proyecto avance y demande características de consulta avanzadas de MongoDB moderno, ejecutaremos la transición bajo el siguiente plan de escalamiento estructurado:

```
[Fase 1: Actual] ──> [Fase 2: Transición] ──> [Fase 3: Producción / Escala]
- Docker local (4.4) - Opción A: Imagen no-AVX  - Railway / MongoDB Atlas
- Staging local (4.4) - Opción B: Atlas Staging  - Upgrade físico de CPU en Torre
```

#### **Fase 1 (Actual): Estabilidad sin costo**
* **Local:** Docker local con versión `4.4.29`.
* **Staging:** Contenedor Docker en la Torre con versión `4.4.29` (Compatibilidad garantizada con hardware antiguo).

#### **Fase 2 (Pruebas con MongoDB Moderno): Pruebas de compatibilidad**
* **Opción A (Contenedores Especiales):** Sustituir en Staging la imagen oficial por la imagen de la comunidad optimizada para CPUs antiguas sin AVX, por ejemplo `fenio/mongodb-no-avx:7.0`.
* **Opción B (Conexión Híbrida en Staging):** Configurar el entorno de Staging en la Torre para que apunte directamente a una instancia gratuita/compartida de **MongoDB Atlas (Nube)**. Esto nos permite evaluar funciones modernas de agregación y validar el comportamiento de la app ante la latencia de internet.

#### **Fase 3 (Producción / Escalamiento Definitivo): Despliegue en la Nube**
* **Nube:** Despliegue definitivo en producción apuntando a **MongoDB Atlas**, el cual provee infraestructura moderna y actualizada que soporta las últimas versiones nativamente.
* **Staging local (Opcional):** Si se desea mantener la base de datos dentro de la Torre física corriendo versiones oficiales modernas de Mongo (5.0+ / 7.0+), se planificará una actualización de hardware del procesador del servidor físico por uno compatible con instrucciones AVX.

---

## 4. Guía Paso a Paso para Iniciar el Entorno Local

Sigue atentamente este checklist para preparar tu ambiente en menos de 15 minutos:

### Paso 4.1: Requisitos Previos
Debes instalar las siguientes herramientas en tu máquina de desarrollo:
1. **Node.js (LTS):** Se recomienda la versión 20 o superior. [Descargar Node.js](https://nodejs.org/).
2. **PNPM:** El gestor de paquetes por defecto del monorepo. Instálalo globalmente en tu terminal:
   ```bash
   npm install -g pnpm
   ```
3. **Docker Desktop:** Requerido para instanciar las bases de datos. [Descargar Docker Desktop](https://www.docker.com/products/docker-desktop/).

---

### Paso 4.2: Variables de Entorno Locales
Clona el proyecto y muévete a la rama `develop`:
```bash
git checkout develop
git pull origin develop
```

Crea los archivos `.env` a partir de sus plantillas:

#### **A. En el Backend**
Crea el archivo `backend/.env` (puedes copiar el contenido de [`backend/.env.example`](backend/.env.example) y limpiarlo según [`docs/00-empezar-aqui/02-instalacion-local.md`](docs/00-empezar-aqui/02-instalacion-local.md)) para conectar a tus bases de datos locales de Docker:
```env
PORT=4000
NODE_ENV=development

# Conexión local a PostgreSQL (Docker)
POSTGRES_HOST=localhost
POSTGRES_PORT=15432
POSTGRES_USER=gosyt_user
POSTGRES_PASSWORD=gosyt_pass
POSTGRES_DB=gosyt_db

# Conexión local a MongoDB (Docker)
USERDB=
PASSWORDDB=
DB_NAME=gosyt_db
DB_HOST=localhost:27017

JWT_SECRET=secreto_de_desarrollo_temporal_123
TOKEN_SECRET=secreto_de_token_desarrollo_123
```

#### **B. En el Frontend**
Crea el archivo `frontend/.env` (a partir de [`frontend/.env.example`](frontend/.env.example)) y define el endpoint del backend local de desarrollo:
```env
# En desarrollo apuntamos al puerto mapeado del backend
VITE_API_URL_DEV=http://localhost:4001

# En producción Docker, Nginx utilizará rutas relativas
VITE_API_URL=
```

---

### Paso 4.3: Levantar Bases de Datos con Docker
Inicia únicamente los servicios de base de datos desde la raíz del proyecto usando el archivo de desarrollo `docker-compose.dev.yml`:
```bash
# Levanta los contenedores en segundo plano (detached)
docker compose -f docker-compose.dev.yml up -d mongo postgres
```

> [!TIP]
> Puedes verificar que los contenedores estén corriendo con el comando `docker ps`. Deberías ver los puertos `15432` (PostgreSQL) y `27017` (MongoDB) expuestos hacia tu localhost.

---

### Paso 4.4: Iniciar la Aplicación en Local
Una vez que las bases de datos estén activas:

1. **Instala las dependencias del monorepo desde la raíz:**
   ```bash
   pnpm install
   ```

2. **Inicia el Backend (en una pestaña de la terminal):**
   ```bash
   cd backend
   pnpm run dev
   ```
   *El servidor de Express levantará en `http://localhost:4001`.*

3. **Inicia el Frontend (en otra pestaña de la terminal):**
   ```bash
   cd frontend
   pnpm run dev
   ```
   *El servidor de desarrollo de Vite levantará en `http://localhost:5173`.*

---

## 5. Convenciones de Git, Protocolo por Fase y Ciclo CI/CD

Seguimos una metodología ágil, trazable y ordenada para garantizar la estabilidad del producto y facilitar el aprendizaje colaborativo.

### 5.1. Protocolo Obligatorio por Fase (Regla de Oro)

Para cualquier desarrollo de módulo o fase en GOSYT (tanto para desarrolladores como para asistentes de IA), se debe cumplir el siguiente ciclo estricto:

```mermaid
flowchart TD
    A[1. Presentar Plan y Arquitectura] --> B{2. ¿Aprobado por el Usuario / Líder?}
    B -- No --> A
    B -- Sí --> C[3. Implementación Estrictamente Acotada]
    C --> D[4. Validación: Lint, Build y Tests]
    D --> E[5. Commit Atómico en Español]
    E --> F[6. Informe Obligatorio de Cierre]
    F --> G[7. DETENERSE: Esperar siguiente aprobación]
```

1. **Antes de codificar:** Presentar objetivo, archivos involucrados, cambios de datos, riesgos de seguridad y pruebas previstas.
2. **Aprobación explícita:** No iniciar implementación sin el "adelante" del usuario/líder.
3. **Durante la implementación:** No tocar módulos ajenos a la fase ni crear carpetas vacías en el código.
4. **Validación:** Ejecutar linter, compilación de TypeScript (`pnpm build`) y tests automáticos (`pnpm test`).
5. **Commit:** Atómico, en español, verificando que el hash exista con `git log -1`.
6. **Checklist de cierre:** Completar el `05-checklist-cierre.md` de la fase en [`docs/05-fases/`](docs/05-fases/README.md) (o [`docs/05-fases/_plantilla/README.md`](docs/05-fases/_plantilla/README.md)).
7. **Detenerse:** Una fase aprobada no autoriza automáticamente a iniciar la siguiente.

---

### 5.2. Estrategia de Ramas

* **`main`:** Solo código certificado de producción. Rama protegida contra push directos.
* **`develop`:** Rama activa de integración. Todo PR aprobado se integra aquí.
* **Ramas de funcionalidad (MVP):** `feat/mvp-fNN-<nombre>` (ej. `feat/mvp-f01-arquitectura`, `feat/mvp-f06-chat`).
* **Ramas de corrección de bugs:** `fix/<nombre>` (ej. `fix/auth-token-refresh`).
* **Ramas de documentación:** `docs/<nombre>` (ej. `docs/plan-mvp`).

```bash
# Flujo diario para crear una rama de fase:
git checkout develop
git pull origin develop
git checkout -b feat/mvp-fNN-nombre-de-tarea
```

---

### 5.3. Convención de Commits (Conventional Commits en Español)

Todos los mensajes de commit deben redactarse en español, en minúsculas y sin punto final:

`tipo(ámbito): descripción en minúscula y sin tilde final`

* `feat(chat): incorpora conversaciones por orden de trabajo`
* `fix(types): hace requerido el id en la interfaz Iuser`
* `refactor(ordenes): extrae modal de detalle hacia componente modular`
* `test(ui): valida el comportamiento responsive en moviles`
* `docs(arquitectura): actualiza el modelo de datos relacional`

> 📚 Para redactar títulos y descripciones profesionales de Pull Requests, consulta [`docs/04-como-se-hace/07-git-commits-y-pr.md`](docs/04-como-se-hace/07-git-commits-y-pr.md) (o `.agents/skills/pull-request-guide/SKILL.md` en local).

---

### 5.4. Pipeline de CI/CD

El flujo de despliegue automatizado funciona de la siguiente manera:

```
[Desarrollador push rama] ──> [Pull Request a develop]
                                       │
                                       ▼ (Revisión de Código)
                            [CI: GitHub Actions Tests & Lint]
                                       │
                                       ▼ (Aprobación y Merge)
                          [Despliegue Automático en Staging ("La Torre")]
                                       │
                                       ▼ (Validación con Usuarios / Demo)
                            [PR aprobado a main] ──> [Producción Vercel & Railway]
```

1. **Integración en Staging (La Torre):** Cuando un Pull Request es aprobado y fusionado en `develop`, un flujo de **GitHub Actions** compila el proyecto y actualiza el servidor demo en tiempo real.
2. **Paso a Producción (La Nube):** Tras comprobar el correcto funcionamiento sobre la demo, se aprueba un PR desde `develop` hacia `main`. Esto dispara el deploy automático final en **Vercel** (Frontend) y **Railway** (Backend).

---

*Documento de arquitectura técnica. Mantenido por el Equipo de Liderazgo Técnico de GOSYT.*

