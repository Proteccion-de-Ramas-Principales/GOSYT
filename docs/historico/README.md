# 📦 Documentación Histórica y Referencia Académica — GOSYT

> [!WARNING]
> **No uses la numeración de fases de estos documentos** para trabajar en el proyecto actual.
> La única fuente de verdad del roadmap y los estados vigentes es [`docs/03-roadmap/ROADMAP.md`](../03-roadmap/ROADMAP.md).

Esta carpeta conserva documentos redactados en etapas iniciales del proyecto, entregas académicas del SENA y guías anteriores de Docker. Se mantienen aquí como **referencia conceptual** y para preservar el contexto histórico sin contaminar la documentación operativa.

---

## Inventario de archivos

| Archivo | Qué contiene | Por qué es histórico / qué lo reemplazó |
|---|---|---|
| [`IMPLEMENTACION_SAAS.md`](./IMPLEMENTACION_SAAS.md) | Plan original de 5 meses, pricing y estructura inicial de roles | Su numeración de fases (Fases 1–9) fue reemplazada por `MVP-F0`…`MVP-F12` en [`ROADMAP.md`](../03-roadmap/ROADMAP.md) |
| [`ESTRATEGIA_IMPLEMENTACION.md`](./ESTRATEGIA_IMPLEMENTACION.md) | Guía conceptual de endurecimiento de seguridad (Helmet, Rate Limit, CORS, sanitización) | Sigue siendo útil como referencia teórica, pero las tareas accionables viven en [`MVP-F11A-endurecimiento`](../05-fases/MVP-F11A-endurecimiento/README.md) |
| [`requeriments.md`](./requeriments.md) | Lista de 27 requisitos de **Visión Futura** (IA contextual, voz, PWA offline, GPS, marketplace) | ❄️ **Congelado para el MVP** (Etapa 3). No implementar mientras el MVP no esté cerrado |
| [`DOCKER_GUIDE.md`](./DOCKER_GUIDE.md) | Manual extenso de desarrollo con laptop + servidor "La Torre" | Fusionado y actualizado en [`02-instalacion-local.md`](../00-empezar-aqui/02-instalacion-local.md) y [`06-operacion/`](../06-operacion/README.md) |
| [`Docker_GOSYT_Guia.md`](./Docker_GOSYT_Guia.md) | Guía rápida inicial de Docker para GOSYT | Fusionada en [`02-instalacion-local.md`](../00-empezar-aqui/02-instalacion-local.md) |
| [`MVP_DEMO.md`](./MVP_DEMO.md) | Guion inicial para demostrar el MVP | Superado y ampliado por [`07-uat-y-capacitacion/`](../07-uat-y-capacitacion/README.md) |
| [`DOCS_EVIDENCIA_SENA.md`](./DOCS_EVIDENCIA_SENA.md) | Entregable académico SENA | Documentación académica histórica |
| [`EVIDENCIA_SENA_RELACIONAL.md`](./EVIDENCIA_SENA_RELACIONAL.md) | Evidencia SENA del modelo relacional inicial | El modelo vivo y futuro está en [`03-modelo-datos.md`](../02-arquitectura/03-modelo-datos.md) |
| [`GA8-220501096-AA1-EV02_Modulos_Integrados.md`](./GA8-220501096-AA1-EV02_Modulos_Integrados.md) | Entregable SENA de módulos integrados | Documentación académica histórica |

---

## ¿Qué leer en su lugar?

- Para empezar en el proyecto: [`docs/README.md`](../README.md)
- Para saber qué funciona hoy en el código: [`ESTADO_PROYECTO.md`](../01-estado-actual/ESTADO_PROYECTO.md)
- Para construir las siguientes fases: [`docs/05-fases/README.md`](../05-fases/README.md)
