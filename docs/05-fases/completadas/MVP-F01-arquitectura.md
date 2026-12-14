# MVP-F01 — Arquitectura Objetivo, Modelo de Datos y Feature Flags

> **Estado:** ✅ Completada *(Aprobada 2026-10-21)*

---

## 1. Qué se construyó

1. **Modelo políglota unificado:** separación clara de responsabilidades entre PostgreSQL 16 (datos relacionales transaccionales multiempresa), MongoDB 4.4 (chat y logs de alto volumen) y Cloudinary (archivos binarios).
2. **Diseño de tablas futuras:** especificación de `evidences` (ampliación), `material_requests`, `material_items`, `expenses` y `attendances`.
3. **Sistema de Feature Flags:** creado `frontend/src/config/features.ts` con `WORK_ORDERS`, `EMPLOYEES`, `SUBSCRIPTIONS` siempre activos y `CHAT`, `PHOTOS`, `MATERIALS`, `EXPENSES`, `ATTENDANCE` gobernados por `VITE_FEATURE_*` (y propagados en `docker-compose.yml` y `frontend/.env.example`).

---

## 2. Archivos clave

- `frontend/src/config/features.ts`
- `frontend/.env.example` y `docker-compose.yml` (`build.args`)
- Documentación viva en [`../../02-arquitectura/03-modelo-datos.md`](../../02-arquitectura/03-modelo-datos.md) y [`../../02-arquitectura/06-feature-flags.md`](../../02-arquitectura/06-feature-flags.md).
