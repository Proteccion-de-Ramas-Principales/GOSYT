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
