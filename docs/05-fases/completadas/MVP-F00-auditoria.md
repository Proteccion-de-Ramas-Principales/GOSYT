# MVP-F00 — Auditoría Técnica y Plan Maestro

> **Estado:** ✅ Completada

---

## 1. Qué se hizo

- Inspección completa de arquitectura backend (`backend/src/`) y frontend (`frontend/src/`).
- Detección de deuda técnica crítica: rutas JS legacy sin montar, esquemas Mongo legacy sin uso, Socket.io sin validación JWT en el handshake, falta de `helmet`/`express-rate-limit`.
- Unificación de nomenclatura oficial (`Etapa 1`, `Etapa 2 MVP-F0..F12`, `Etapa 3 congelada`) y creación de `AGENTS.md`.

---

## 2. Referencias

- Informe detallado original (local): `.agents/fases-practices/practica-mvp-f00-auditoria/00-informe-auditoria.md`.
- Brechas de seguridad pendientes trasladadas a [`../MVP-F11A-endurecimiento/README.md`](../MVP-F11A-endurecimiento/README.md).
