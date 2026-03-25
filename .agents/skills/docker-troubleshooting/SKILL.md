---
name: docker-troubleshooting
description: Pasos para solucionar el error "Input/output error" de node_modules en Windows/WSL.
---

# 🐳 Docker en Windows: Solución a Archivos Bloqueados (WSL Desync)

## El Problema
Al desarrollar con Docker en Windows utilizando el motor WSL2, a menudo ocurre una desincronización del sistema de archivos al mapear carpetas pesadas como `node_modules` como volúmenes.
El contenedor intenta acceder a los archivos, pero Windows/WSL los "bloquea", resultando en:

```text
openat2 /app/node_modules: input/output error
Error response from daemon: failed to create task for container
```

## Solución Definitiva (Hard Reset de WSL)
No basta con reiniciar el contenedor ni podar volúmenes locales. El bloqueo ocurre a nivel de Kernel de Windows. Se debe reiniciar la máquina virtual subyacente.

**Sigue este flujo exacto:**

1. **Cerrar todo acceso local**: Cierra tu IDE (VS Code) o cualquier terminal que esté apuntando a tu proyecto.
2. **Apagar Docker Desktop**: Ve a la barra de tareas de Windows, haz clic derecho sobre el ícono de la ballena de Docker y selecciona "Quit Docker Desktop".
3. **Apagar el subsistema WSL**: Abre **PowerShell como Administrador** y ejecuta el siguiente comando para forzar el apagado global de la capa de Linux:
   ```bash
   wsl --shutdown
   ```
4. **Reconstruir la Cache**:
   - Vuelve a iniciar Docker Desktop y espera a que el motor esté verde (Running).
   - Abre tu proyecto en VS Code.
   - Reconstruye los contenedores desde cero para asegurar permisos limpios:
   ```bash
   docker compose -f docker-compose.dev.yml up --build
   ```

Este proceso libera los bloqueos "fantasma" de Windows y permite que `node_modules` se monte correctamente de nuevo.

---

## Docker se Vuelve Lento con el Tiempo (Alto Consumo de CPU)

### Causa

`CHOKIDAR_USEPOLLING=true` sin intervalo definido hace que nodemon/Vite revise cambios de archivos **constantemente en loop**, quemando CPU progresivamente. Después de 30–60 minutos de desarrollo el contenedor se frena notablemente.

### Solución

Agregar `CHOKIDAR_INTERVAL=1000` en las variables de entorno de **ambos servicios** en `docker-compose.dev.yml`:

```yaml
# Backend
environment:
  - CHOKIDAR_USEPOLLING=true
  - CHOKIDAR_INTERVAL=1000   # ← revisar cambios cada 1 segundo, no constantemente
  - NODE_ENV=development

# Frontend
environment:
  - CHOKIDAR_USEPOLLING=true
  - CHOKIDAR_INTERVAL=1000
  - WATCHPACK_POLLING=true    # ← necesario para Vite en Windows/WSL2
```

Después de editar el archivo, reconstruir:
```bash
docker compose -f docker-compose.dev.yml up --build
```

---

## `MODULE_NOT_FOUND` al Reiniciar Nodemon

### Causa

Nodemon detecta un cambio de archivo y reinicia el proceso de Node.js **antes** de que el volumen de `node_modules` esté listo en WSL2. El módulo existe pero el sistema de archivos aún no lo ve.

```text
Error: Cannot find module 'xyz'
code: 'MODULE_NOT_FOUND'
[nodemon] app crashed - waiting for file changes before starting...
```

### Solución 1 — Agregar delay de arranque a nodemon

En `backend/nodemon.json` (o `package.json` en la config de nodemon), agregar un delay:

```json
{
  "delay": "1500",
  "watch": ["src"],
  "ext": "ts,js",
  "exec": "ts-node src/index.ts"
}
```

### Solución 2 — Hard Reset (si el error persiste)

Seguir el flujo de Hard Reset descrito arriba (`wsl --shutdown` → reiniciar Docker → `--build`).

> **Regla práctica:** Si el error aparece solo 1 vez y nodemon se recupera solo, es normal. Si aparece 3+ veces seguidas o el backend ya no levanta, hacer Hard Reset.

