# 📚 Índice Maestro de Documentación — GOSYT

> **Propósito:** Guía de navegación para desarrolladores, líderes técnicos y evaluadores.  
> Explica qué leer según la tarea que vas a realizar, qué documentos están **vigentes**, cuáles son **históricos** y cómo se organiza el proyecto tanto si trabajas con IA como de forma manual (sin IA).

---

## 1. Mapa Rápido: ¿Qué Necesitas Hacer?

| Necesidad | Documento Recomendado | Ubicación |
|---|---|---|
| **Entender las reglas del proyecto y flujo de trabajo** | [`AGENTS.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/AGENTS.md) | Raíz del proyecto |
| **Instalar el proyecto en local o Docker** | [`README.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/README.md) y [`DOCKER_GUIDE.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/DOCKER_GUIDE.md) | Raíz del proyecto |
| **Consultar el estado real de desarrollo (qué funciona y qué no)** | [`SETUP_COMPLETED.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/SETUP_COMPLETED.md) | Raíz del proyecto |
| **Saber cuál es la fase actual y las siguientes del MVP** | [`ROADMAP_IMPLEMENTACION.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/ROADMAP_IMPLEMENTACION.md) | Raíz del proyecto |
| **Crear commits, ramas y pull requests correctamente** | [`CONTRIBUTING.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/CONTRIBUTING.md) | Raíz del proyecto |
| **Redactar un Pull Request profesional con plantillas** | [`pull-request-guide/SKILL.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/.agents/skills/pull-request-guide/SKILL.md) | `.agents/skills/` *(local)* |
| **Probar la demo del MVP paso a paso** | [`docs/MVP_DEMO.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/docs/MVP_DEMO.md) | Carpeta `docs/` |
| **Estudiar o solucionar dudas de PostgreSQL y ORM** | [`postgres-orm-performance/SKILL.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/.agents/skills/postgres-orm-performance/SKILL.md) | `.agents/skills/` *(local)* |
| **Consultar buenas prácticas de rendimiento web y backend** | [`docs/performance-guide/README.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/docs/performance-guide/README.md) | Carpeta `docs/` |
| **Aprender sobre WebSockets en GOSYT** | [`gosyt-websockets/SKILL.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/.agents/skills/gosyt-websockets/SKILL.md) | `.agents/skills/` *(local)* |
| **Aprender sobre cobros de suscripciones y Stripe** | [`stripe-cli-guide/SKILL.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/.agents/skills/stripe-cli-guide/SKILL.md) | `.agents/skills/` *(local)* |

---

## 2. Clasificación Oficial de Documentos

Para evitar confusiones entre documentos antiguos y nuevos, se clasifican en tres categorías:

### 🟢 A. Documentos Vigentes y Operativos (Fuente de Verdad)

Estos documentos reflejan el código actual y deben consultarse para el trabajo diario:

1. **[`AGENTS.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/AGENTS.md)**: Punto de partida universal (reglas de Git, seguridad, comandos de prueba, numeración de fases).
2. **[`SETUP_COMPLETED.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/SETUP_COMPLETED.md)**: Inventario fiel de lo que está programado y funcional en el backend y frontend.
3. **[`ROADMAP_IMPLEMENTACION.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/ROADMAP_IMPLEMENTACION.md)**: Hoja de ruta oficial estructurada en Etapas 1, 2 (MVP) y 3.
4. **[`README.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/README.md)** y **[`CONTRIBUTING.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/CONTRIBUTING.md)**: Onboarding de desarrolladores y flujo de contribución.
5. **[`GUIA_LIDER_TECNICO.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/GUIA_LIDER_TECNICO.md)**: Manejo de ramas protegidas, code reviews y justificación de carpetas locales.
6. **[`docs/performance-guide/`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/docs/performance-guide)**: 8 guías técnicas de optimización (índices, paginación, CDN, caché, etc.).
7. **`.agents/skills/`** *(local en `.gitignore`)*:
   - `gosyt-architecture-master-plan`: Plan maestro oficial por fases (Fase MVP-F0 a MVP-F11).
   - `gosyt-project-index`: Checklist paso a paso de construcción.
   - `pull-request-guide`: Estándares de Pull Requests.
   - `postgres-orm-performance`: Optimización y fundamentos SQL/Sequelize.
   - `gosyt-websockets`: Manejo de Socket.io.
   - `stripe-cli-guide`: Pruebas de webhooks y pagos con Stripe.

---

### 🟡 B. Documentos Históricos de Referencia

Documentos redactados en etapas iniciales del proyecto. Contienen valor conceptual, pero su numeración de fases o detalles de implementación han sido superados por el plan maestro:

* **[`IMPLEMENTACION_SAAS.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/IMPLEMENTACION_SAAS.md)**: Plan original de 5 meses. Mantiene vigencia conceptual para pricing y roles, pero su numeración de fases no debe usarse para el MVP.
* **[`ESTRATEGIA_IMPLEMENTACION.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/ESTRATEGIA_IMPLEMENTACION.md)**: Buenas prácticas de seguridad (Helmet, Rate Limit, CORS). Guía valiosa para el endurecimiento de seguridad pendiente.
* **[`DOCS_EVIDENCIA_SENA.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/DOCS_EVIDENCIA_SENA.md)**, **[`EVIDENCIA_SENA_RELACIONAL.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/EVIDENCIA_SENA_RELACIONAL.md)**, **[`GA8-220501096-AA1-EV02_Modulos_Integrados.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/GA8-220501096-AA1-EV02_Modulos_Integrados.md)**: Documentación académica asociada a entregables del SENA.

---

### ❄️ C. Visión Futura (Congelada para el MVP)

* **[`requeriments.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/requeriments.md)**: Lista de 27 requisitos avanzados (asistente de IA contextual, reconocimiento de voz para técnicos, offline PWA, marketplace, predicción de cuellos de botella).  
  **Estado:** Congelado. No implementar en el MVP actual para no desenfocar la entrega del producto base a producción.

---

## 3. Numeración Oficial de Fases: Guía Anti-Confusiones

Para evitar que "Fase 7" signifique cosas distintas según el documento:

```mermaid
graph LR
    subgraph Etapa1 [Etapa 1: Fundamentos (Completada)]
        F1_6[Fases 1 a 6 Antiguas<br/>Setup, Auth, Suscripciones, Stripe, Usuarios, Órdenes Base]
    end

    subgraph Etapa2 [Etapa 2: MVP por Módulos (Vigente)]
        direction TB
        F0[MVP-F0: Auditoría y Plan ✅]
        F1[MVP-F1: Arquitectura y Modelo ⏳]
        F2[MVP-F2: Layout Responsive 🟡]
        F3[MVP-F3: Componentes y Detalle ⏳]
        F4[MVP-F4: Alertas y Notificaciones 🟡]
        F5[MVP-F5: Liderazgo y Permisos ⏳]
        F6[MVP-F6: Chat Tiempo Real 🟡]
        F7[MVP-F7: Fotografías y Evidencias 🟡]
        F8[MVP-F8: Materiales ⏳]
        F9[MVP-F9: Costos y Compras ⏳]
        F10[MVP-F10: Personal y Asistencia ⏳]
        F11[MVP-F11: Validación Integral ⏳]
        F0 --> F1 --> F2 --> F3 --> F4 --> F5 --> F6 --> F7 --> F8 --> F9 --> F10 --> F11
    end

    subgraph Etapa3 [Etapa 3: Visión Futura (Congelada)]
        Futuro[IA, Gamificación, GPS, PWA Offline, Marketplace]
    end

    Etapa1 --> Etapa2
    Etapa2 -.-> Etapa3
```

> ⚠️ **Regla:** Utilizar siempre el prefijo **`MVP-F`** (ejemplo: `MVP-F7` para Fotografías). Si alguien menciona "Fase 7" a secas, aclarar si se refiere a Fotografías (`MVP-F7`) o al módulo futuro de IA (`requeriments.md`).

---

## 4. Guía para Desarrolladores Sin IA (Trabajo Autónomo)

Si estás trabajando sin asistencia de IA, sigue este flujo directo:

1. **Revisar estado:** Abre [`SETUP_COMPLETED.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/SETUP_COMPLETED.md) para confirmar qué endpoints y componentes ya existen.
2. **Consultar la fase:** Abre [`ROADMAP_IMPLEMENTACION.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/ROADMAP_IMPLEMENTACION.md) y localiza la fase `MVP-FN` en la que se está trabajando.
3. **Revisar guías de práctica:** En `.agents/fases-practices/practica-mvp-fNN-<nombre>/` encontrarás guías de aprendizaje (`00-aprendizaje.md`), backend (`01-backend-guia.md`), frontend (`02-frontend-guia.md`) y pruebas (`03-tests-guia.md`).
4. **Verificar antes de subir:**
   ```bash
   # En frontend:
   cd frontend && pnpm lint && pnpm build && pnpm test -- --run

   # En backend:
   cd backend && pnpm build && pnpm test
   ```
5. **Crear rama y PR:** Crea tu rama con prefijo `feat/mvp-fNN-<nombre>` y redacta el PR siguiendo [`pull-request-guide/SKILL.md`](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/.agents/skills/pull-request-guide/SKILL.md).

---

## 5. Mantenimiento y Limpieza del Repositorio

Archivos temporales o de pruebas directas identificados que no forman parte del núcleo productivo (mantener controlados):
- `temp_develop_auth.tsx` (raíz): archivo de referencia temporal.
- `scratch_list_issues.js` (raíz): script de consulta puntual.
- `backend/src/test_*.ts`: scripts de diagnóstico de red y correo (ejecución manual).
- `backend/src/routes/*.js`: rutas legacy sin montar (reemplazadas por TypeScript).
