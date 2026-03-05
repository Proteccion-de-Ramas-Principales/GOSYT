---
name: git-flow
description: Estrategia de ramas y convenciones de commits para el proyecto GOSYT. Aplica esta skill antes de hacer cualquier commit o crear cualquier rama.
---

# Git Flow — GOSYT

## Estructura de Ramas

```
main          ← Solo versiones estables de producción
  └── develop ← Integración de todas las features
        └── feature/nombre-feature ← Una rama por funcionalidad
        └── hotfix/nombre-bug      ← Correcciones urgentes en producción
        └── release/x.x.x         ← Preparación de versiones
```

## Ciclo de Trabajo Obligatorio

```
1. Partir siempre de develop actualizado:
   git checkout develop && git pull

2. Crear rama de feature:
   git checkout -b feature/nombre-descriptivo

3. Hacer commits atómicos (un commit = un cambio lógico)

4. Al terminar, hacer git push de la rama feature

5. Crear PR (Pull Request) de feature → develop para revisión

6. NUNCA hacer merge directo sin PR en develop o main
```

## Convenciones de Commits (Conventional Commits)

```
feat:     nueva funcionalidad
fix:      corrección de bug
refactor: mejora de código sin cambio funcional
docs:     cambios en documentación
chore:    tareas de mantenimiento (deps, config)
test:     adición o modificación de tests
style:    cambios de formato (espacios, comas, etc.)
```

### Ejemplos Correctos

```
feat: add checkSubscription middleware to protected routes
fix: correct companyName column mapping in Sequelize model
refactor: move useServices to hooks directory
feat: seed default plans on startup
docs: add Docker guide for development environment
```

### Ejemplos INCORRECTOS

```
cambios           ← No descriptivo
fix bug           ← Demasiado vago
update            ← Sin contexto
WIP               ← No debe llegar al repositorio remoto
```

## Reglas de Comandos

- Siempre ejecutar `git add` y `git commit` desde la **raíz del repositorio** (`GOSYT/`), no desde subdirectorios.
- Siempre ejecutar `git push` después de hacer commits locales para que el remoto esté al día.
- Verificar el estado antes de commitear: `git status`

## Fase Actual → Rama Correcta

| Fase del Roadmap       | Rama                  |
| ---------------------- | --------------------- |
| Fase 3: Suscripciones  | feature/subscriptions |
| Fase 4: Pagos          | feature/payments      |
| Fase 5: Usuarios       | feature/users         |
| Fase 6: Órdenes        | feature/orders        |
| Fase 7: IA y Analítica | feature/ai            |
