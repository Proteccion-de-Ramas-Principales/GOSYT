# 🎨 Cómo estilizar interfaces como profesional en GOSYT (Tailwind CSS)

Esta guía resume las reglas prácticas de diseño UI/UX que usamos en GOSYT para que cualquier pantalla, modal, tarjeta o formulario se vea limpio, alineado y responsive en **móvil (`360px`)** y **escritorio (`1440px`)**.

---

## 1. La regla de oro del `div`: Contenedor vs. Contenido

No pongas estilos visuales (`shadow-2xl`, `overflow-y-auto`, `p-6`, `rounded-2xl`) en **dos cajas anidadas**.

- **Mal (lo que pasaba antes en Editar Empleado):** `Modal.tsx` ya tenía `bg-white rounded-2xl shadow-2xl p-5 max-h-[90vh] overflow-y-auto` y el formulario `MainForm` repetía `shadow-2xl p-6 max-h-[85vh] overflow-y-auto`. Resultado: **doble scroll y botón cortado**.
- **Bien:** El **padre (`Modal`)** controla la caja, la sombra y el scroll; el **hijo (`MainForm`)** solo controla su `grid` y su `gap`.

```tsx
{/* Padre: caja + scroll */}
<Modal title="Editar empleado" onClose={onClose}>
  {/* Hijo: solo distribución interna */}
  <MainForm className="w-full grid grid-cols-1 md:grid-cols-2 gap-4" />
</Modal>
```

---

## 2. ¿Cuándo usar `flex` vs. `grid`?

| Necesidad | Usa | Ejemplo en GOSYT |
|---|---|---|
| Alinear elementos en **una fila o columna** (botones, avatar + texto, navbar) | `flex` | Pie del formulario: `flex flex-col-reverse sm:flex-row justify-end gap-2.5` |
| Distribuir tarjetas o campos en **filas y columnas simétricas** | `grid` | `MainForm`: `grid grid-cols-1 md:grid-cols-2 gap-4` |

### El truco clave de `grid`: `col-span-*` y `min-w-0`
1. **Elementos de ancho completo dentro de un `grid` de 2 columnas:** si pones un título o un pie de botones dentro de `grid-cols-2` sin `md:col-span-2`, ocupará solo la columna izquierda y **descuadrará toda la grilla**. Usa siempre `md:col-span-2`.
2. **Evitar desbordamiento horizontal en `360px`:** los hijos de `flex` o `grid` pueden crecer más que la pantalla si tienen textos largos (correos o títulos). Pon **`min-w-0`** en el contenedor hijo y **`break-all`** o **`truncate`** en el texto.

---

## 3. Anatomía de un formulario profesional

1. **Mobile-first siempre:** empieza con `grid-cols-1` (apilado en móvil) y agrega `md:grid-cols-2` (2 columnas en tablet/escritorio).
2. **Jerarquía de textos:**
   - Título del bloque: `text-sm font-semibold text-brand-text`
   - Etiqueta (`<label>`): `text-xs font-semibold text-brand-text-muted mb-1.5`
   - Input: `w-full px-3.5 py-2.5 text-sm rounded-xl border border-brand-border`
3. **Estado Focus claro (accesibilidad):**
   - `focus:bg-white focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20`
4. **Inputs de archivo (`type="file"`):**
   - Nunca muestres el `<input type="file">` crudo del navegador (siempre se corta el texto `"Sin ar...nados"`). Ocúltalo con `className="hidden"`, conecta un `useRef` y renderiza un `<button type="button">` limpio con icono `Upload`.
5. **Pie de botones (`Cancel` + `Guardar`):**
   - En móvil (`flex-col-reverse`): el botón principal queda **arriba** y ocupa el 100% (`w-full`).
   - En escritorio (`sm:flex-row justify-end`): quedan alineados a la derecha, con **Cancelar** secundario a la izquierda y la **acción principal** a la derecha.

---

## 4. Espaciado consistente (Sistema de 4px de Tailwind)

En Tailwind, `1 unidad = 4px`:
- `gap-2` (`8px`): entre icono y texto o entre botones juntos.
- `gap-4` (`16px`): entre campos de un formulario o tarjetas en móvil.
- `p-4` (`16px`) / `p-6` (`24px`): padding interno de tarjetas y modales.
- `pt-4 border-t border-gray-100`: separador limpio antes del pie de botones.

---

## 5. Paleta e identidad visual de GOSYT

- **Navegación / Fondos oscuros:** azul marino (`bg-dark`, `text-brand-text`).
- **Acción primaria / Estado activo:** turquesa (`bg-brand`, `bg-brand-accent`).
- **Superficies:** fondo azulado claro (`bg-brand-bg`) y tarjetas blancas (`bg-white`, `bg-brand-card`) con bordes suaves (`border-brand-border`, `border-gray-100`).
- **Iconos:** `lucide-react` (`size-4` en botones/inputs, `size-5` en encabezados).
