# 02 — Pipeline CI/CD y Comandos de Pruebas

## 1. Qué valida GitHub Actions (`.github/workflows/ci.yml`)

El workflow se dispara en `push` a `develop` o `main` sobre el runner `self-hosted`:

| Job | Directorio | Qué ejecuta | Bloquea deploy |
|---|---|---|---|
| `backend-tests` | `./backend` | `pnpm install --frozen-lockfile`, `pnpm run build`, `pnpm test` (`NODE_ENV=test`, `JWT_SECRET=test_secret_ci`) | ✅ Sí |
| `frontend-tests` | `./frontend` | `pnpm install --frozen-lockfile`, `pnpm test -- --run` | ✅ Sí |
| `security-audit` | raíz | `pnpm audit --audit-level=critical` *(solo en eventos `pull_request`)* | Informativo en PR |
| `deploy` | raíz | Reinicia `docker compose` en La Torre tras pasar los jobs anteriores | — |

---

## 2. Validación local obligatoria antes de cada commit/PR

Aunque el CI de `frontend-tests` solo corre `vitest`, siempre ejecuta también `lint` y `build` localmente para no romper TypeScript ni Nginx en Docker:

```bash
# Frontend completo
cd frontend
pnpm lint
pnpm build
pnpm test -- --run

# Backend completo
cd backend
pnpm build
pnpm test
```

### Comandos útiles para depurar un solo test

```bash
# Un archivo específico en backend (Jest)
cd backend && pnpm test -- workOrder.service.test.ts

# Un archivo específico en frontend (Vitest)
cd frontend && pnpm test -- --run ChatTab.test.tsx

# Cobertura en backend
cd backend && pnpm test:coverage
```
