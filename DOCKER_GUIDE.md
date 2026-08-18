# 🐳 Guía Completa de Docker: Entorno Local vs. Servidor La Torre

---

## 💻 1. Entorno Local (Laptop del Desarrollador)
*Filosofía: Desarrollo ligero y rápido sin sobrecargar la memoria RAM.*

### 1.1. Iniciar solo las Bases de Datos (PostgreSQL y MongoDB)
En el entorno local, preferimos **solo contenerizar las bases de datos** usando Docker. El código fuente de la aplicación (Frontend y Backend) se ejecuta directamente en la máquina anfitriona (con `pnpm dev` u otros comandos locales).

- **¿Por qué?**: Esto permite aprovechar el *Hot Reload* instantáneo de las herramientas de desarrollo modernas, facilita el uso del debugger del IDE y consume significativamente menos memoria RAM que virtualizar toda la infraestructura.

**Comando para iniciar bases de datos en segundo plano:**
```bash
docker compose up -d postgres_db mongo_db
```

### 1.2. Comandos Frecuentes en Local

| Acción | Comando |
| :--- | :--- |
| **Ver estado de contenedores locales** | `docker ps` |
| **Ver logs de PostgreSQL (en vivo)** | `docker logs -f postgres_db` |
| **Ver logs de MongoDB (en vivo)** | `docker logs -f mongo_db` |
| **Detener las bases de datos** (al terminar la jornada) | `docker compose stop` |
| **Detener y eliminar contenedores/redes locales** | `docker compose down` |
| **Limpiar volúmenes de datos localmente** (si se quiere reiniciar desde cero) | `docker compose down -v` |

> **Nota:** Usar `docker compose down -v` eliminará permanentemente los datos locales de tus bases de datos. Utilízalo solo si necesitas empezar con una base de datos completamente limpia.

---

## 🖥️ 2. Servidor de Staging / Pruebas ("La Torre")
*Filosofía: Contenedores compilados de producción (Demo / CI/CD) + Red de pruebas.*

### 2.1. Despliegue Manual o Reinicio tras un `git pull`
Cuando traes cambios manuales desde el repositorio remoto (`git pull origin develop`), debes asegurarte de que las imágenes Docker se recompilen con el código más reciente.

**Comando para recompilar las imágenes de producción y reiniciar los servicios sin tirar las BDs:**
```bash
docker compose up -d --build
```

**Comando para reinicio limpio completo** (bajar todo, compilar de nuevo y levantar):
```bash
docker compose down && docker compose up -d --build
```

### 2.2. Reinicio de Servicios Específicos

| Acción | Comando |
| :--- | :--- |
| **Recompilar y reiniciar solo el backend** | `docker compose up -d --build backend` |
| **Recompilar y reiniciar solo el frontend** | `docker compose up -d --build frontend` |
| **Reiniciar un contenedor colgado sin recompilar** | `docker restart <nombre_contenedor>` |

### 2.3. Monitoreo y Diagnóstico en La Torre

| Acción | Comando |
| :--- | :--- |
| **Ver todos los contenedores en ejecución y sus puertos** | `docker ps` |
| **Ver recursos consumidos en tiempo real (CPU, RAM)** | `docker stats` |
| **Inspeccionar logs en vivo del backend** | `docker logs --tail 100 -f gosyt-backend` |
| **Inspeccionar logs en vivo del frontend** | `docker logs --tail 100 -f gosyt-frontend` |

---

## 🧹 3. Mantenimiento y Limpieza General de Docker (Para ambos entornos)

**Comando para liberar espacio borrando contenedores detenidos, imágenes huérfanas y cachés de construcción no utilizadas:**
```bash
docker system prune -a --volumes
```

> ⚠️ **ADVERTENCIA DE USO RESPONSABLE:** 
> Este comando es destructivo. Eliminará todo lo que Docker considere "no en uso", incluyendo imágenes descargadas, caché de build y volúmenes anónimos. Asegúrate de que tus contenedores críticos estén en ejecución antes de lanzarlo o tendrás que volver a descargar y compilar todo en el próximo `up`.
