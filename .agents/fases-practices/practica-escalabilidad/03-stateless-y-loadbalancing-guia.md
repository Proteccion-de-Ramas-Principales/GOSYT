# 03 — Escalabilidad Horizontal: Arquitectura Stateless y Load Balancing

## ¿Qué es el Escalado Horizontal?
Cuando GOSYT crezca, un solo servidor no soportará todas las visitas.
- **Escalado Vertical:** Comprar un servidor más grande (más RAM, más CPU). Tiene un límite.
- **Escalado Horizontal:** Poner 2, 5 o 10 servidores idénticos procesando peticiones en paralelo.

Para que esto funcione, el backend debe ser **Stateless (Sin Estado)**.

---

## 1. El Enemigo: Archivos en el Servidor (Stateful)

Si 5 dueños de empresa intentan subir fotos al mismo tiempo:
```
El Dueño 1 se conecta al Servidor A -> Sube la foto 'foto1.jpg'
El Dueño 2 se conecta al Servidor B -> Busca ver la 'foto1.jpg' de su empleado
Resultado: ❌ Error 404 (Not Found). El servidor B no tiene esa foto en su disco duro.
```

### ✅ Solución que ya estás aplicando en GOSYT: **Cloudinary**
Como todas las imágenes de evidencias o avatares se suben a **Cloudinary**, y en la Base de Datos solo guardamos una `https://res.cloudinary.com/...`, el Servidor B puede leer la URL en la BD y mostrarla sin problemas.

**Regla de Escalabilidad:** `NUNCA guardes archivos localmente: uploads/**/*.png o ./tmp/ para el largo plazo.` Todo archivo permanente debe ir a S3, Cloudinary o equivalente.

---

## 2. El Enemigo: JWT vs Session Local (Adelantado por JWT)
GOSYT ya utiliza JSON Web Tokens (`JWT`). Esa es una decisión excelente para escalar horizontalmente.

- **Con Sesiones (Cookies de servidor o local RAM):**
  - Si un usuario hace login, se le asigna `SessionID=123`.
  - El Load Balancer manda su siguiente petición al Servidor 2. El servidor 2 desconoce esta sesión.
  - Resultado: Deslogueado aleatoriamente o requiere "Sticky Sessions" (que atan el usuario al mismo Server toda la vida).

- **Con JWT (Stateless total):**
  - Cualquiera de los 5 servidores de GOSYT sabe desencriptar el Token porque todos tienen la misma `process.env.JWT_SECRET`.
  - No importa qué servidor te responda la petición: todos validan el JWT perfectamente sin base de datos en su caché de memoria.

---

## 3. ¿Cómo configurar NGINX o AWS Elastic Load Balancer (ELB)?

El esquema en un VPS o en la Nube **Fase 9 avanzada** será así:

```
[ Usuario Stiven en Firefox ]
           │
           ▼
[ Load Balancer D.O / AWS / Nginx ]
           │
    ┌──────┼─────┬──────┐
    ▼      ▼     ▼      ▼
[ GOSYT A] [ B ] [ C ] [ D ]
    │      │     │      │
    └───> [PostgreSQL] <─┘
```

Si haces docker-compose de producción localmente y quieres escalar, el archivo de Docker de la Fase 9 (`docker-compose.prod.yml`) se le puede inyectar otro NGINX que haga balanceo de carga:

### 📄 `nginx.conf` (Balanceador)
```nginx
upstream gosyt_backends {
    server backend1.gosyt.com:3000;
    server backend2.gosyt.com:3000;
    server backend3.gosyt.com:3000;
}

server {
    listen 80;
    
    location / {
        proxy_pass http://gosyt_backends;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## Beneficios Inmediatos de esta Práctica
GOSYT ya es casi un sistema Stateless a nivel de arquitectura. Lo único que impide que en Fase 9 le hagas `docker-compose up --scale backend=5` es el procesamiento de WebSockets en memoria (02-postgres-y-redis-guia) y los Excels en Memoria (01-memoria-colas-guia). Al aplicar ambos conceptos este SaaS será 100% Horizontalmente escalable sin dolores de cabeza.
