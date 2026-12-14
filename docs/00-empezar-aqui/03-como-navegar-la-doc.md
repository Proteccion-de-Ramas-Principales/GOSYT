# 03 — Cómo navegar la documentación (guía para trabajar sin IA)

Esta guía te dice exactamente **qué leer según tu objetivo**, para que no pierdas tiempo leyendo documentos históricos o buscando información repartida.

---

## 1. Escenario A: Es tu primer día en el proyecto

1. Lee [`01-que-es-gosyt.md`](./01-que-es-gosyt.md) (10 min) para entender qué problema resuelve GOSYT y sus 4 roles.
2. Levanta el entorno con [`02-instalacion-local.md`](./02-instalacion-local.md) y entra con `owner@gosyt.com` / `Password123`.
3. Recorre el código real guiándote con [`../01-estado-actual/ESTADO_PROYECTO.md`](../01-estado-actual/ESTADO_PROYECTO.md).
4. Revisa las reglas de Git en [`../../CONTRIBUTING.md`](../../CONTRIBUTING.md).

---

## 2. Escenario B: Vas a construir una fase pendiente tú solo (sin IA)

Sigue siempre este orden de 5 pasos:

1. **Ubica la fase** en [`../03-roadmap/ROADMAP.md`](../03-roadmap/ROADMAP.md) y verifica sus dependencias (por ejemplo, hacer `MVP-F11A` de seguridad antes de exponer módulos nuevos).
2. **Abre la carpeta de la fase** en [`../05-fases/`](../05-fases/README.md). Cada fase pendiente tiene exactamente **6 archivos**:
   - `README.md` → objetivo, alcance (qué entra y qué NO), reglas de negocio y sub-fases.
   - `01-modelo-datos.md` → tablas/colecciones, campos, relaciones e índices.
   - `02-backend.md` → pasos archivo por archivo (`Model` → `Repository` → `Service` → `Controller` → `Routes` → `Socket`) + contratos exactos de API.
   - `03-frontend.md` → tipos, hook API (`useApiExecutor`), hooks TanStack Query, componentes, pestaña y feature flag.
   - `04-tests.md` → casos de prueba obligatorios en Jest y Vitest (incluyendo aislamiento multiempresa y permisos por rol).
   - `05-checklist-cierre.md` → comandos de validación, lista de verificación, commits sugeridos y plantilla de PR.
3. **Revisa decisiones marcadas como `Requiere aprobación`:** algunas fases dejan opciones marcadas con `> [!IMPORTANT] Requiere aprobación antes de implementar`. Confírmalas con el equipo o decide una antes de escribir el modelo.
4. **Usa las recetas de [`../04-como-se-hace/`](../04-como-se-hace/README.md)** cada vez que te preguntes *"¿cómo se hacía aquí un endpoint / un evento Socket.io / una subida a Cloudinary / un test con mocks?"*.
5. **Trabaja por sub-fases:** no intentes hacer toda una fase grande (como `MVP-F12`) en un solo commit gigante. Cierra sub-fase A, corre tests, commitea; luego sub-fase B, etc.

---

## 3. Escenario C: Vas a corregir un bug o mejorar algo ya existente

1. Consulta [`../01-estado-actual/ESTADO_PROYECTO.md`](../01-estado-actual/ESTADO_PROYECTO.md) para ubicar la ruta, el controlador, el servicio y la carpeta `features/<dominio>` correspondiente.
2. Si necesitas ver cómo se construyó originalmente una funcionalidad cerrada, revisa su ficha en [`../05-fases/completadas/README.md`](../05-fases/completadas/README.md).
3. Si el bug involucra arquitectura (capas, JWT, Socket.io, TanStack Query), consulta [`../02-arquitectura/README.md`](../02-arquitectura/README.md).

---

## 4. Qué NO debes usar como guía de trabajo

- **`docs/historico/`**: solo guarda memoria histórica y requisitos congelados (`requeriments.md`). No uses su numeración de fases.
- **Rutas `backend/src/routes/*.js` y modelos `orden.tareas.ts` / `evidencias.ts`**: son código legacy sin montar que se limpiará en `MVP-F11`.
- **Carpetas `.agents/fases-practices/practica-fase*` (sin prefijo `mvp`)**: corresponden a la numeración antigua y además `.agents/` no se versiona en Git.
