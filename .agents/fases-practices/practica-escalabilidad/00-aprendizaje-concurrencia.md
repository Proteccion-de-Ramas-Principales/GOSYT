# 00 — Aprendizaje: Concurrencia y Escala (El Enemigo Invisible)

## 🖼️ Misión: "Tu código no falla, falla tu escala"

Esa imagen que leíste es la cruda realidad del mundo SaaS. Cuando programas GOSYT en tu computadora, tú eres el **único** usuario enviando peticiones. Todo va a la velocidad de la luz. 

Pero, ¿Qué pasa cuando GOSYT tiene 50 empresas registradas, y a las 8:00 AM, 500 técnicos abren la app celular al mismo tiempo, y 50 Jefes intentan crear órdenes de trabajo al mismo segundo?

Ese escenario se llama **Concurrencia** (muchas personas haciendo lo mismo al mismo tiempo).
Ahí es donde GOSYT (y Node.js) empiezan a sudar frío.

---

## 💥 ¿Cómo se muere GOSYT con la Concurrencia?

En un entorno monolítico normal que no previó la escala, ocurren estas 3 muertes súbitas:

### 1. El Embotellamiento de la Base de Datos (Pool Exhaustion)
PostgreSQL no tiene conexiones ilimitadas. Por defecto, solo permite ~100 conexiones simultáneas.
Si 200 técnicos piden su lista de órdenes a las 8:00 AM, la base de datos dice: *"No tengo más ventanillas de atención"*. La petición número 101 se queda esperando, el técnico ve que la app "se queda cargando infinito" e Internet se cae (Error 504 Gateway Timeout).

### 2. Condición de Carrera (Race Condition)
Imagínate que GOSYT tiene una Fase de "Inventario".
Una empresa tiene **1 sola** bomba de agua en stock.
El Técnico Juan en Bogotá pide la bomba de agua.
El Técnico Pedro en Medellín pide la bomba de agua.
Ambos le dan clic al botón "Solicitar" en el **Mismo Milisegundo**.
Si tu código no está preparado para la concurrencia, ¡Ambos técnicos reciben mensaje de "Aprobado", y el inventario queda en `-1`! Tu sistema vendió algo que no existía.

### 3. El colapso del Hilo Principal (Event Loop Block)
Node.js es **Single-Thread** (solo tiene un cerebro para resolver todo). Si un jefe pide descargar un archivo PDF gigante con las estadísticas de 10,000 órdenes (Fase 7)... El cerebro de Node.js se congela generando el PDF. Si en ese mismo segundo un técnico intenta hacer *Login*, su petición se queda bloqueada hasta que el reporte del Jefe termine. ¡Colapso!

---

## 🛠️ ¿GOSYT necesita Concurrencia?

**Sí. Total e indiscutiblemente.** 
GOSYT es un proyecto B2B SaaS. Tus clientes son empresas que a su vez tienen empleados, lo que crea un efecto multiplicador enorme.

Además, usas **WebSockets** (Socket.io). 500 técnicos conectados al mismo tiempo a un Socket significa 500 canales de escucha abiertos permanentemente consumiendo RAM del servidor.

---

## 🛡️ Las 4 Defensas de Escalabilidad para GOSYT

Para evitar que la imagen de Instagram sea tu triste realidad, aplicaremos estas defensas en la **Fase 9 (DevOps y Escalabilidad)**:

1. **PgBouncer (Para el Embotellamiento BD):** Es un recepcionista súper rápido que se pone delante de PostgreSQL. En vez de abrir 1000 conexiones reales a la BD, recibe las 1000 peticiones y las administra en una fila turbo-rápida.
2. **Transacciones ACID / SELECT FOR UPDATE (Para las Carreras):** Es decirle a tu repositorio (`workOrderRepository`): *"Cuando vayas a cambiar el estado de esta orden, enciérrala con llave en la base de datos hasta que termines, para que nadie más la toque milisegundos antes"*.
3. **PM2 Cluster Mode / PM2 Load Balancer:** ¿Recuerdas que Node.js tiene un solo cerebro? Con PM2 le diremos a tu servidor (ej. un VPS de 4 núcleos) que levante 4 clones de GOSYT idénticos. Si 10,000 técnicos entran, el tráfico se divide entre los 4 cerebros.
4. **Redis (Para WebSockets):** Socket.io no escala mágicamente si tienes 4 clones de GOSYT. El Técnico A podría estar conectado al Clon 1, y el Jefe A conectado al Clon 2. Cuando el Técnico pida material, el Jefe no lo sabrá porque están en clones distintos. Redis actúa como un canal maestro subterráneo para que los 4 clones hablen entre sí.
