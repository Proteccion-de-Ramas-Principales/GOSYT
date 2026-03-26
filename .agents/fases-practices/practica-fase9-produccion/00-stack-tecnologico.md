# Fase 9: DevOps, Escalabilidad en Producción y Tooling Moderno

Análisis de la imagen proporcionada (Stack Carlos Azaustre):

## Nuestro Setup de GOSYT Integrado al Nuevo Stack:

### 1. Backend + Base de Datos (Node.js)
* **PostgreSQL:** Lo actual, ideal (Fuerte acoplamiento ACID para facturas, ordenes).
* **Redis:** IMPRESCINDIBLE para escalar WebSockets en cluster. Sin Redis Adapter, cuando uses PM2 Cluster (varios CPUs), los sockets no se comunicarán. 
* **Node.js:** Tu runtime base actual que sigue siendo la recomendación.

### 2. DevOps & Hosteo
* **Docker:** El estándar. Debemos *dockerizar* el Frontend y Backend separadamente usando `Dockerfiles` multi-stage. Esto lo tienes parcialmente iniciado en `docker-compose.dev.yml`. 
* **GitHub Actions:** El corazón del CI/CD. Automáticamente al hacer *Push* a la rama `main`, Github Actions construirá los containers, correrá tests y hará el despliegue.
* **Coolify:** ES EL MEJOR REEMPLAZO GRATUITO PARA VERCEL/HEROKU. Si configuras un servidor barato en AWS/DigitalOcean, puedes instalar Coolify y auto-gestionar todo GOSYT con 1 click.

### 3. Frontend & Testing
* **React:** Sigues con React, perfecto. Cuando migres o crezcas puedes explorar *Next.js 16*, pero la Arquitectura "Feature-Driven" (Vertical Slicing) - _LA CUAL ACABAS DE IMPLEMENTAR EXITOSAMENTE_ - es exactamente lo recomendado en la imagen.
* **Vitest / Playwright / Biome:**
   - **Vitest:** El sucesor de Jest. Ya viene con tu Vite, es ultra rápido para Unit Tests de tus `hooks` y utilidades.
   - **Playwright:** Hará las pruebas de "Cajero" automatizadas que simulan clics en el navegador.
   - **Biome:** ESLint + Prettier es el pasado. Biome formatea y hace lints en microsegundos usando Rust. (Mejora dramática en DX).

## TODOs Próximos
- [ ] Cambiar el Linter/Formatter actual a BiomeJS.
- [ ] Configurar `.github/workflows/main.yml` para correr Vitest en cada Push.
- [ ] Mover el Hosting manual hacia una instancia (VPS) operada por Coolify o Docker manual para soporte escalable mediante Nginx Reverso / PgBouncer.
