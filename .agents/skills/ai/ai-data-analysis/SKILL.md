---
name: ai-data-analysis
description: Skill para el módulo de Analítica e IA de GOSYT (Fase 7). Guía sobre cómo integrar LLMs para analizar órdenes de trabajo, rendimiento de técnicos y detección de anomalías.
---

# IA y Analítica — GOSYT (Fase 7)

## Objetivo del Módulo

Integrar Inteligencia Artificial en GOSYT para:

1. **Análisis de rendimiento de técnicos** (órdenes completadas, tiempos de respuesta, carga de trabajo).
2. **Alertas inteligentes** cuando un técnico está sobrecargado (más de N órdenes activas).
3. **Predicciones** de cuellos de botella antes de que ocurran.
4. **Generación de informes ejecutivos** en lenguaje natural para los dueños de empresa.
5. **Detección de anomalías** (ej. órdenes que llevan demasiado tiempo abiertas).

## Principios de Privacidad y Seguridad

> **CRÍTICO:** Los datos enviados a cualquier LLM externo (OpenAI, Gemini, etc.) DEBEN ser **anonimizados**.
> NUNCA enviar nombres reales de clientes o empleados a APIs externas. Usar IDs numéricos o códigos internos.

## Arquitectura del Módulo de IA

```
backend/src/
├── ai/
│   ├── prompts/       # Plantillas de prompts del sistema
│   ├── services/      # Llamadas a LLM (OpenAI/Gemini API)
│   └── analyzers/     # Lógica de análisis de datos antes de enviar al LLM
```

## Patrón de Llamada a LLM

Los prompts de sistema DEBEN:

1. Dar un rol claro: "Eres un analista de operaciones de campo..."
2. Pedir respuesta en JSON estructurado para poder procesarla programáticamente.
3. Incluir las métricas numéricas calculadas desde la BD (no texto libre de negocio).

```ts
// Ejemplo de prompt para análisis de técnico sobrecargado
const systemPrompt = `
Eres un analista de operaciones. Recibirás métricas de técnicos en JSON.
Devuelve SIEMPRE un JSON con este formato:
{
  "alerts": [{ "technicianId": number, "reason": string, "severity": "low" | "medium" | "high" }],
  "recommendations": [{ "action": string, "technicianId": number }]
}
`;
```

## Tipos de Análisis Planeados

| Módulo                    | Descripción                                      | Fase   |
| ------------------------- | ------------------------------------------------ | ------ |
| Carga de técnicos         | Alertas por técnico con > X órdenes activas      | Fase 7 |
| Tiempo de cierre          | Predicción de órdenes que no cerrarán a tiempo   | Fase 7 |
| Informe ejecutivo mensual | Resumen narrativo generado por LLM para el owner | Fase 7 |
| Detección de anomalías    | Órdenes inactivas muy largas, patterns inusuales | Fase 7 |
| Gamificación              | Rankings y métricas de desempeño para técnicos   | Fase 7 |
