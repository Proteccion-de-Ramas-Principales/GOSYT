# 📚 Documentación Oficial de GOSYT — Empieza Aquí

> **Propósito:** Centro único de navegación para desarrolladores (trabajando **con o sin IA**), líderes técnicos y evaluadores.
> Toda esta carpeta está pensada para que puedas entender la arquitectura, conocer qué está construido hoy y programar las fases siguientes de punta a punta sin adivinar contratos ni perderte entre documentos antiguos.

---

## 1. Mapa rápido: ¿qué necesitas hacer hoy?

| Necesidad | Qué abrir primero | Ruta |
|---|---|---|
| **Entender qué es GOSYT, sus roles y su vocabulario** | Qué es GOSYT y glosario | [`00-empezar-aqui/01-que-es-gosyt.md`](./00-empezar-aqui/01-que-es-gosyt.md) |
| **Levantar el proyecto en local o con Docker** | Guía de instalación local | [`00-empezar-aqui/02-instalacion-local.md`](./00-empezar-aqui/02-instalacion-local.md) |
| **Saber cómo usar esta documentación sin IA** | Cómo navegar la documentación | [`00-empezar-aqui/03-como-navegar-la-doc.md`](./00-empezar-aqui/03-como-navegar-la-doc.md) |
| **Ver qué funciona HOY en el código y qué falta** | Estado real del proyecto | [`01-estado-actual/ESTADO_PROYECTO.md`](./01-estado-actual/ESTADO_PROYECTO.md) |
| **Ver el orden oficial de fases y lo que sigue** | Hoja de ruta oficial | [`03-roadmap/ROADMAP.md`](./03-roadmap/ROADMAP.md) |
| **Entender las capas de backend, frontend, BD y seguridad** | Arquitectura del sistema | [`02-arquitectura/README.md`](./02-arquitectura/README.md) |
| **Aprender la receta paso a paso para agregar código nuevo** | Guías prácticas "Cómo se hace" | [`04-como-se-hace/README.md`](./04-como-se-hace/README.md) |
| **Construir una fase pendiente paso a paso (sin IA)** | Desglose por fases MVP | [`05-fases/README.md`](./05-fases/README.md) |
| **Probar pagos Stripe, Docker en producción, CI o errores comunes** | Operación y despliegue | [`06-operacion/README.md`](./06-operacion/README.md) |
| **Ejecutar pruebas de aceptación (UAT) y capacitación** | UAT y capacitación | [`07-uat-y-capacitacion/README.md`](./07-uat-y-capacitacion/README.md) |
| **Optimizar consultas, imágenes, caché y lazy loading** | Guía de rendimiento | [`performance-guide/README.md`](./performance-guide/README.md) |
| **Consultar las reglas obligatorias de Git y trabajo** | Reglas del proyecto | [`../AGENTS.md`](../AGENTS.md) y [`../CONTRIBUTING.md`](../CONTRIBUTING.md) |

---

## 2. Estructura de carpetas de `docs/`

```text
docs/
├── README.md                         ← Estás aquí (Índice maestro)
├── 00-empezar-aqui/                  ← Onboarding: qué es GOSYT, instalación, cómo navegar
├── 01-estado-actual/                 ← Inventario real verificado contra el código fuente
├── 02-arquitectura/                  ← Capas backend/frontend, BD, seguridad, sockets, flags
├── 03-roadmap/                       ← ÚNICA fuente de verdad del estado de fases
├── 04-como-se-hace/                  ← Recetas reutilizables (módulo completo, endpoint, socket, tests)
├── 05-fases/                         ← Desglose ejecutable de cada fase (pendientes + fichas cerradas)
├── 06-operacion/                     ← Docker prod, CI/CD, Stripe CLI, troubleshooting
├── 07-uat-y-capacitacion/            ← Contexto técnico UAT y plan de capacitación
├── performance-guide/                ← 8 guías de optimización web y PostgreSQL
└── historico/                        ← Documentos iniciales y académicos (solo referencia)
```

---

## 3. Regla anti-confusiones de fases (`MVP-F*`)

En documentos antiguos (`docs/historico/`) existen referencias a "Fase 6", "Fase 7", "Fase 8" que corresponden a una numeración vieja.
Para evitar errores:

- **Usa siempre el prefijo `MVP-F`** para el trabajo actual (ej. `MVP-F7` es **Fotografías**, no Inteligencia Artificial).
- La **única fuente de verdad** sobre qué fase está terminada, en qué orden seguir y qué contiene cada una es [`03-roadmap/ROADMAP.md`](./03-roadmap/ROADMAP.md).

---

## 4. Flujo corto para construir una fase tú solo (sin IA)

1. Revisa [`03-roadmap/ROADMAP.md`](./03-roadmap/ROADMAP.md) para confirmar cuál es la siguiente fase y sus dependencias.
2. Abre la carpeta de la fase en [`05-fases/`](./05-fases/README.md) y lee sus 6 archivos en orden (`README.md` → `01-modelo-datos.md` → `02-backend.md` → `03-frontend.md` → `04-tests.md` → `05-checklist-cierre.md`).
3. Si tienes dudas sobre cómo se escribe una capa, consulta la receta en [`04-como-se-hace/01-receta-modulo-completo.md`](./04-como-se-hace/01-receta-modulo-completo.md).
4. Crea tu rama desde `develop` (`feat/mvp-fNN-<nombre>`), desarrolla por sub-fases y corre siempre las validaciones antes de hacer PR:
   ```bash
   cd frontend && pnpm lint && pnpm build && pnpm test -- --run
   cd backend && pnpm build && pnpm test
   ```
