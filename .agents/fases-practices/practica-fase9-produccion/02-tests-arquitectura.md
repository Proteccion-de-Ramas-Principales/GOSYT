# Guía de Testing y Arquitectura Moderna (Vitest & Biome)

Del *Stack de Carlos Azaustre*, aplicaremos a GOSYT las dos herramientas más revolucionarias del último año.

## 1. BIOME (El reemplazo de ESLint y Prettier)
Biome centraliza el Linter (Buscar errores tontos en código) y el Formatter (Ordenar tabulaciones) en milisegundos usando Rust.

### Setup Rápido (En Backend y Frontend)
```bash
npm install --save-dev --save-exact @biomejs/biome
npx @biomejs/biome init
```

Esto generará un `biome.json`. Ábrelo y configúralo:
```json
{
  "$schema": "https://biomejs.dev/schemas/1.6.0/schema.json",
  "organizeImports": {
    "enabled": true
  },
  "linter": {
    "enabled": true,
    "rules": {
      "recommended": true
    }
  },
  "formatter": {
    "enabled": true,
    "indentStyle": "space",
    "lineWidth": 100
  }
}
```
**Comando estrella:** `npx @biomejs/biome check --apply ./src` (Arregla todos los problemas de estructura de TODA tu app en 1 segundo).

---

## 2. VITEST (El reemplazo de Jest)
Ya tienes Vite en React, Vitest lee tu `vite.config.ts` automáticamente, sin configuraciones complejas que Jets requeriría.

### Instalación
```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom
```

### Ejemplo de Unit Test en Componente (Ej: `Button.test.tsx`)
```typescript
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Button from './Button';

describe('Boton Common Component', () => {
    it('Debe renderizar y emitir el evento onClick', () => {
        let clicked = false;
        render(<Button onClick={() => { clicked = true }}>Enviar</Button>);
        
        const btnElement = screen.getByText('Enviar');
        expect(btnElement).toBeDefined();
        
        fireEvent.click(btnElement);
        expect(clicked).toBe(true);
    });
});
```

En el `package.json`, agregas: `"test": "vitest"`. Ahora, al correr `npm run test`, tendrás Hot-Reload de Tests instantáneo.

## Mejores Prácticas
1. **Vertical Slicing Tests**: Al tener la arquitectura `Feature-Driven`, guarda tus tests **DENTRO** de la feature (ej. `src/features/auth/components/__tests__/LoginForm.test.tsx`). Nunca los asiles lejos de su lógica de negocio.
2. **Setup File**: Si vas a testear Componentes UI siempre, crea un `setupTests.ts` y configura `import '@testing-library/jest-dom/vitest';`, esto habilita funciones muy legibles como `expect().toBeInTheDocument()`.
