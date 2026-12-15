# MVP-F11 — Auditoría Frontend (Responsive, Accesibilidad y Rendimiento)

---

## 1. Ajustes pendientes detectados

1. **Sidebar por rol (`frontend/src/components/` / `layouts/`):** si el equipo lo aprueba, ocultar *Facturación* y *Mejorar Plan* cuando `user.role === 'jefe'` (hoy el backend bloquea con `403` estas rutas para `jefe`).
2. **Buscador en `ViewEmployees` (`frontend/src/features/employees/`):** conectar el input `"Buscar personal:"` al filtrado real por nombre/cédula/correo/rol (hoy es solo visual).

---

## 2. Matriz de verificación Responsive (en navegador real)

Probar todas las pantallas principales (`/`, `/login`, `/dashboard/work-orders`, `WorkOrderDetailModal` con todas sus pestañas, `/dashboard/view-employees`, `/dashboard/created-empleado`, `/dashboard/upgrade`, `/dashboard/superadmin`):

| Ancho | Dispositivo referencia | Qué verificar |
|---|---|---|
| `360 px` | Android compacto | Cero scroll horizontal, tarjetas legibles, tabs con scroll suave, modales con padding adecuado |
| `390 px` | iPhone estándar | Drawer móvil (`NavMobile`), botones táctiles ≥ 40 px de alto, formularios sin cortes |
| `768 px` | Tablet vertical | Transición limpia entre tarjetas y columnas, cabecera sin solapamientos |
| `1024 px` | Tablet horizontal / laptop pequeña | Sidebar + tabla de órdenes con columnas legibles |
| `1280 px` | Laptop estándar | Espaciado equilibrado, modales centrados |
| `1440 px` | Monitor escritorio | Sin líneas de texto excesivamente anchas ni espacios vacíos rotos |

---

## 3. Auditoría de rendimiento y accesibilidad

- Ejecutar **Lighthouse** en Chrome DevTools (Performance, Accessibility, Best Practices).
- Revisar `docs/performance-guide/`:
  - Lazy loading de rutas pesadas (`React.lazy` + `Suspense` en páginas de dashboard/superadmin).
  - Limpieza de listeners Socket.io al desmontar componentes (`socket.off`).
  - Contraste de colores y atributos `aria-label` en botones de solo icono (campana, cerrar modal, acciones `⋮`).
