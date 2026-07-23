---
name: gosyt-scaling-saas
description: Guía rápida y soluciones (troubleshooting) para cuando GOSYT alcance picos altos de usuarios y escale a SaaS.
---

# GOSYT: SaaS Escalability Troubleshooting

Esta skill contiene soluciones para problemas comunes cuando el servidor empieza a quedarse corto de recursos debido al aumento masivo de empresas/usuarios. Asegúrate de leer y entender `implementacion_saas.md` para más contexto.

## 1. Servidor se reinicia repentinamente o lanza *Out of Memory (OOM)*
**Causa probable:** Lectura de Excels gigantes o descargas de muchos perfiles empujados todos a la vez a la RAM (`multer.memoryStorage()`).
**Solución:**
- Migrar archivos Excel por archivos CSV puros.
- Leer el CSV usando librerías de "Streams" (`csv-parser`) pasados a una Work Queue (ej. Redis BullQM), para no asfixiar el Event Loop de NodeJS.

## 2. API "colgada" (Requests en Pending Eternamente al intentar iniciar subidas masivas)
**Causa probable:** El Event Loop de Node.js está bloqueado. Iteraciones síncronas masivas subiendo cosas por HTTP (ej: 500 solicitudes a Cloudinary en un bucle `for`).
**Solución:**
- Nunca iterar llamadas I/O pesadas en serie en el endpoint de la API principal.
- Responder con un HTTP 202 (Accepted) y pasar el array o buffer a una cola asíncrona (RabbitMQ / BullMQ) o un _Background Worker / Child Process_.
- El Front-End deberá consultar si la "tarea con ID XYZ terminó".

## 3. Demasiadas conexiones PostgreSQL activas (Too many clients)
**Causa:** Node.js abre demasiadas conexiones pool simultáneas por la carga de tráfico o picos *spikes*.
**Solución:** Instalar y configurar PgBouncer en frente de la BD. Modificar la String de Conexión de Sequelize para engancharse al puerto del proxy de conexión PgBouncer en vez del 5432 nativo.

## 4. Estado Desincronizado (JWT Authentication)
**Causa:** Se configuró un Load Balancer (AWS ELB o Nginx Load Balancing) con 5 servidores de Node y la autenticación empezó a rebotar si se usaban Session Cookies en RAM en el backend antiguo.
**Solución:** Verificar que el Auth de GOSYT es 100% Stateless (JWT almacenado en HttpOnly Cookie o LocalStorage del cliente). Nada de `express-session` con memorystorage.
