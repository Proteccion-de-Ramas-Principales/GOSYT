---
name: gosyt-project-index
description: Índice principal de GOSYT. Úsalo como punto de entrada para entender el proyecto y luego consulta la skill específica del área en que vas a trabajar.
---

# GOSYT — Índice de Skills

GOSYT es un SaaS de gestión de órdenes de trabajo **multiempresa** orientado al sector de servicios técnicos de campo.

## Fase Actual del Proyecto

> **Fase 4: Proceso de pago con Stripe** (Paso: Integracion Frontend)

## Roadmap de Fases

| Fase | Descripción                          | Estado                     |
| ---- | ------------------------------------ | -------------------------- | ------------- |
| 1    | Fundamentos y Setup                  | ✅ Completo                |
| 2    | Autenticación y Roles                | ✅ Completo                |
| 3    | Suscripciones y Demo (20 días)       | ✅ Completo                |
| 4    | Proceso de Pago (Stripe/MercadoPago) | 🔄 En progreso (Backend ✅ | frontend ⏳ ) |
| 5    | Gestión de Usuarios (bulk)           | ⏳ Pendiente               |
| 6    | Órdenes de Trabajo + Chat            | ⏳ Pendiente               |
| 7    | IA y Analítica                       | ⏳ Pendiente               |
| 8    | DevOps y Calidad                     | ⏳ Pendiente               |
| 9    | Presentación Final                   | ⏳ Pendiente               |

## Guía de Skills por Área

Antes de trabajar en cualquier módulo, lee la skill correspondiente:

### Backend

- **`.agents/skills/backend/backend-architecture/SKILL.md`** → Arquitectura en capas (Repository → Service → Controller)
- **`.agents/skills/backend/database-postgres/SKILL.md`** → Sequelize, modelos, seeds, migraciones
- **`.agents/skills/backend/security-auth/SKILL.md`** → JWT, roles, middleware chain

### Frontend

- **`.agents/skills/frontend/react-architecture/SKILL.md`** → React + TypeScript, hooks, estructura de carpetas, HTTP client

### DevOps

- **`.agents/skills/devops/git-flow/SKILL.md`** → Estrategia de ramas y convención de commits
- **`.agents/skills/devops/docker-setup/SKILL.md`** → Contenedores, comandos frecuentes, volúmenes

### Inteligencia Artificial (Fase 7)

- **`.agents/skills/ai/ai-data-analysis/SKILL.md`** → LLMs, análisis de órdenes, privacidad, reportes

## Normas de Mentoría (del archivo IMPLEMENTACION_SAAS.md)

1. El agente explica conceptos **antes** de escribir código.
2. El alumno (Stiven) debe razonar e implementar por su cuenta.
3. El agente NO inserta código sin instrucción explícita o permiso del alumno.
4. El agente hace preguntas de examen en cada fase.
5. Cada fase tiene su rama `feature/*` y sus commits atómicos y semánticos.
