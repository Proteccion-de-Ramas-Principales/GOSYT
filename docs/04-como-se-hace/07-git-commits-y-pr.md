# 07 — Git, Commits en Español y Pull Requests

Resumen operativo de [`../../CONTRIBUTING.md`](../../CONTRIBUTING.md) y de la guía local de PRs.

---

## 1. Ramas oficiales

- `main`: **producción estable.** Nunca hagas push directo aquí; solo recibe merges desde `develop`.
- `develop`: **integración activa.** Todas tus ramas parten de aquí y vuelven aquí vía PR.
- Tus ramas:
  - Nueva fase o módulo: `feat/mvp-fNN-<nombre>` (ej. `feat/mvp-f12-superadmin`)
  - Corrección de bug: `fix/<nombre>` (ej. `fix/socket-jwt-auth`)
  - Documentación: `docs/<nombre>`

```bash
git checkout develop
git pull origin develop
git checkout -b feat/mvp-f07-fotografias
```

---

## 2. Formato obligatorio de commits

Siempre en **español**, minúsculas y sin punto final:

```text
tipo(ámbito): descripción corta en minúscula
```

Tipos válidos: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `style`.
Ejemplos:
- `feat(evidencias): agrega endpoint de subida multiple a cloudinary`
- `fix(socket): valida jwt y membresia de empresa en handshake`
- `test(superadmin): cubre eliminacion en cascada y rollback`

> [!CAUTION]
> **Nunca uses `git add .`** (podrías arrastrar archivos temporales). Agrega cada archivo explícitamente: `git add ruta/al/archivo.ts`.

---

## 3. Plantilla rápida para abrir un Pull Request hacia `develop`

**Título:** igual que un commit convencional, ej. `feat(evidencias): implementa galeria fotografica por orden (MVP-F07)`.

```markdown
## Qué cambia y por qué
- Resumen en 2–4 viñetas del alcance de la fase o sub-fase.

## Cambios técnicos principales
- Backend: modelos, servicios y rutas tocadas.
- Frontend: hooks, componentes y feature flag utilizado.

## Cómo se probó
- [ ] `cd backend && pnpm build && pnpm test` (resultado)
- [ ] `cd frontend && pnpm lint && pnpm build && pnpm test -- --run` (resultado)
- [ ] Verificación manual en navegador (desktop + móvil 360/390 px)

## Notas de despliegue / variables nuevas
- Indicar si requiere activar `VITE_FEATURE_*` o añadir variables en `.env`.
```
