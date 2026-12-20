# MVP-F07 — Checklist de Cierre

---

## 1. Validación técnica obligatoria

- [ ] `cd backend && pnpm build && pnpm test` — todos los tests pasan (incluido `user.service.test.ts` para comprobar que avatares siguen intactos).
- [ ] `cd frontend && pnpm lint && pnpm build && pnpm test -- --run` — sin errores.
- [ ] Prueba manual con `VITE_FEATURE_PHOTOS=true`:
  - [ ] Subir 2 fotos (`.jpg`/`.png`) y 1 PDF en una orden.
  - [ ] Verificar en Cloudinary que quedaron bajo la carpeta de empresa/orden.
  - [ ] Abrir la misma orden en otro navegador y confirmar actualización en vivo (`evidence:created`).
  - [ ] Probar eliminar como técnico una foto propia (permitido) y una del jefe (bloqueado `403`).
- [ ] Verificar diseño responsive en móvil (360/390 px) y escritorio (1280 px).
- [ ] Verificar actualización de `MVP-F12` (asegurar que destrucción de empresa limpia `EvidencePg` y sus `publicId` en Cloudinary).

---

## 2. Commits sugeridos

1. `feat(evidencias): amplia modelo y servicio cloudinary para archivos por orden`
2. `feat(evidencias): expone endpoints get, post y delete en ordenes de trabajo`
3. `feat(evidencias): implementa galeria por dias y subida multiple en photostab`
4. `test(evidencias): agrega pruebas unitarias backend y vitest en frontend`

---

## 3. Actualizar al terminar

- Marcar `MVP-F07` como ✅ en [`docs/03-roadmap/ROADMAP.md`](../../03-roadmap/ROADMAP.md), [`AGENTS.md`](../../../AGENTS.md) y `ESTADO_PROYECTO.md`.
- Actualizar `docker-compose.yml` / `.env.example` solo si el equipo decide activar `VITE_FEATURE_PHOTOS=true` por defecto en producción.
