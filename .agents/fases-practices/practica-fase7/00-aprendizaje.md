# 📚 Fase 7 — IA y Analítica: Cómo se Conecta Todo

## ¿Qué vamos a construir?

En esta fase GOSYT pasa de ser una app de gestión a una plataforma **inteligente**:

| Feature | Descripción |
|---------|-------------|
| 🤖 AI Assistant | Chat conversacional que responde preguntas sobre la operación |
| 📊 Dashboard Analítico | Gráficos interactivos de KPIs: órdenes, técnicos, tiempos |
| 🔮 Predicción de cuellos de botella | Alertas cuando un técnico está sobrecargado |
| 🚨 Detección de anomalías | Comportamientos fuera de lo normal (fraude, ineficiencias) |

---

## 🧱 Arquitectura: Cómo se Conecta

```
Frontend (React)
    │
    ├── ChatAI.tsx          → POST /ai/query      → aiService → OpenAI API
    │                                                           ↓ respuesta
    │                                                      formato + contexto
    │
    ├── AnalyticsDashboard.tsx → GET /analytics/kpis → analyticsService → PostgreSQL
    │                         → GET /analytics/charts
    │
    └── AlertasPanel.tsx    ← Socket.io ← predictionService (cron job cada 6h)
                                                      ↓
                                              analyzes orders from PostgreSQL
```

### Flujo del AI Assistant
```
1. Usuario escribe: "¿Cuántas órdenes están pendientes esta semana?"
2. Frontend → POST /gosyt/ai/query { message, companyId }
3. aiService → construye contexto (consulta BD)
4. aiService → llama OpenAI con context + pregunta
5. OpenAI responde → aiService formatea la respuesta
6. Frontend muestra respuesta en chat
```

### Flujo del Dashboard Analítico
```
1. Owner abre /dashboard/analytics
2. Frontend → GET /analytics/kpis?period=week&companyId=X
3. analyticsService → queries SQL agregados en PostgreSQL
4. Retorna array de KPIs → Frontend renderiza con Recharts
```

---

## 🛠️ Herramientas y Frameworks a Instalar

### Backend

```bash
# IA: SDK de OpenAI para llamar al modelo de lenguaje
npm install openai

# Cron jobs: para predicciones automáticas cada 6 horas
npm install node-cron
npm install --save-dev @types/node-cron
```

### Frontend

```bash
# Librería de gráficos (la más usada con React)
npm install recharts

# Librería para markdown (la IA responde con formato markdown)
npm install react-markdown
```

### ¿Por qué estas herramientas?

| Herramienta | Alternativas | Por qué la elegimos |
|-------------|-------------|---------------------|
| `openai` | LangChain, Anthropic SDK | SDK oficial, simple, bien documentado |
| `recharts` | Chart.js, Victory, Nivo | Fácil de usar con React, muchos tipos de gráficos |
| `node-cron` | Agenda.js, Bull | Simple para cron jobs sin Redis |
| `react-markdown` | marked.js | Integra bien con React, seguro |

---

## 📁 Archivos Nuevos que Crearás

### Backend
```
backend/src/
├── services/
│   ├── ai.service.ts           ← Llama a OpenAI + construye contexto
│   └── analytics.service.ts   ← Queries de KPIs + predicciones
├── repositories/
│   └── analyticsRepository.pg.ts  ← Queries SQL crudas de analítica
├── controllers/
│   ├── ai.controller.ts
│   └── analytics.controller.ts
├── routes/
│   ├── ai.routes.ts
│   └── analytics.routes.ts
└── jobs/
    └── predictionJob.ts        ← Cron job que corre cada 6 horas
```

### Frontend
```
frontend/src/
├── pages/dashboard/
│   ├── AnalyticsDashboard.tsx  ← Página principal de analítica
│   └── ChatAI.tsx              ← Chat con el asistente IA
├── hooks/
│   ├── useAnalytics.ts         ← Llama a la API de analytics
│   └── useAiChat.ts            ← Gestiona el historial del chat
└── components/dashboard/
    ├── KpiCard.tsx             ← Tarjeta de KPI individual
    ├── OrdersChart.tsx         ← Gráfico de órdenes por semana
    ├── TechnicianHeatmap.tsx   ← Mapa de calor de carga de técnicos
    └── AlertBanner.tsx         ← Banner de alertas de predicción
```

---

## 🔑 Variables de Entorno Necesarias

Agregar en `backend/.env`:
```env
# OpenAI
OPENAI_API_KEY=sk-proj-...         # Lo consigues en platform.openai.com
OPENAI_MODEL=gpt-4o-mini           # Modelo más económico, bueno para consultas simples
```

---

## 💡 Concepto Clave: "Contexto de la IA"

La IA NO sabe nada de tu empresa. Antes de preguntarle, debes **inyectarle el contexto**:

```typescript
// ❌ Sin contexto → respuesta genérica inútil
prompt = "¿Cuántas órdenes están pendientes?"

// ✅ Con contexto → respuesta específica
prompt = `
Eres el asistente de GOSYT para la empresa "Homecenter".
Datos actuales de la operación:
- Órdenes pendientes: 12
- Órdenes en progreso: 7  
- Técnicos activos: 5
- Técnico más cargado: Juan (4 órdenes)

Usuario pregunta: ¿Cuántas órdenes están pendientes?
`
```

---

## ✅ Tests que Debes Escribir en Esta Fase

| Test | Tipo | Qué verifica |
|------|------|-------------|
| `ai.service.test.ts` | Unitario | Que el contexto se construye correctamente antes de llamar a OpenAI |
| `analytics.service.test.ts` | Unitario | Que los KPIs se calculan bien (con datos mockeados) |
| `ai.routes.test.ts` | Integración | Que `POST /ai/query` retorna 200 con respuesta cuando OpenAI está mockeado |
| `analytics.routes.test.ts` | Integración | Que `GET /analytics/kpis` retorna KPIs reales de la BD de prueba |
| `AnalyticsDashboard.cy.ts` | E2E (Cypress) | Que el owner ve los gráficos correctamente en `/dashboard/analytics` |

---

## 📖 Lectura Recomendada Antes de Implementar

1. **Documentación de OpenAI** (solo la sección "Chat Completions"): https://platform.openai.com/docs/guides/text-generation
2. **Recharts Getting Started** (solo los primeros 2 ejemplos): https://recharts.org/en-US/guide
3. **node-cron format** (la tabla de expresiones cron): https://www.npmjs.com/package/node-cron#cron-syntax
