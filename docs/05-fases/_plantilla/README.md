# Plantilla de fase — cómo documentar una fase nueva

> Copia esta carpeta completa como `docs/05-fases/MVP-FNN-<nombre>/` y rellena cada archivo.
> Una fase está **lista para construirse** cuando una persona sin IA puede leer estos 6 archivos y programarla sin adivinar nada.

| Archivo | Responde a la pregunta… |
|---|---|
| `README.md` | ¿Qué se construye, qué NO, de qué depende, en qué orden (sub-fases)? |
| `01-modelo-datos.md` | ¿Qué tablas/colecciones/campos nuevos hay y cómo se relacionan? |
| `02-backend.md` | ¿Qué archivos creo/modifico en el backend, en qué orden, y cuál es el contrato exacto de cada endpoint? |
| `03-frontend.md` | ¿Qué tipos, api, hooks y componentes creo, y dónde se conectan en la UI? |
| `04-tests.md` | ¿Qué casos de prueba son obligatorios para dar la fase por buena? |
| `05-checklist-cierre.md` | ¿Qué comando corro, qué marco y qué commit/PR hago para cerrar? |

---

## Esqueleto de `README.md` de la fase

```markdown
# MVP-FNN — <Nombre>

> **Estado:** ⏳ Pendiente · **Rama sugerida:** `feat/mvp-fNN-<nombre>` · **Depende de:** MVP-Fxx
> **Feature flag:** `VITE_FEATURE_<X>` · **Estimación:** N días

## 1. Objetivo (en una frase)
## 2. Historias de usuario (rol → quiero → para)
## 3. Alcance
### Entra
### NO entra (se deja para después)
## 4. Reglas de negocio (numeradas, verificables)
## 5. Permisos por rol (tabla owner / jefe / tecnico / superadmin)
## 6. Sub-fases (cada una cierra con su propio commit o PR)
## 7. Riesgos y decisiones pendientes (marcar las que requieren aprobación)
## 8. Glosario de la fase
```

## Esqueleto de `02-backend.md`

```markdown
## Orden de construcción
1. Modelo  → `backend/src/models/postgreSQL/X.pg.ts` + registrar en `config/dbPostgres.ts`
2. Repositorio → `backend/src/repositories/postgreSQL/x.repository.pg.ts`
3. Servicio → `backend/src/services/postgreSQL/x.service.ts`
4. Controlador → `backend/src/controllers/x.controller.ts`
5. Rutas → `backend/src/routes/x.routes.ts` + montar en `server.ts`
6. Sockets (si aplica) → emitir con `getIO()` desde el servicio

## Contrato de cada endpoint
### `METHOD /gosyt/ruta`
- Roles: ...   · Middlewares: AuthenticateToken, checkSubscription, VerifyRole(...)
- Body / params / query
- Respuesta 2xx (formato responseBuilder)
- Errores (400/403/404/409) y cuándo ocurren
- Regla de seguridad: companyId SIEMPRE de req.user
```

> Consulta la receta general en [`../../04-como-se-hace/01-receta-modulo-completo.md`](../../04-como-se-hace/01-receta-modulo-completo.md).
