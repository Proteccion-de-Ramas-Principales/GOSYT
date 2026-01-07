# 📚 Análisis Completo: Hook [useAuthApi](file:///c:/Users/Yaorj/Documents/GOSYT/RedConectada/frontend/src/hooks/UseAuthApi.ts#44-236)

## 🎯 Propósito del Hook

Este custom hook centraliza **toda la lógica de autenticación y gestión de usuarios** de tu aplicación. Es un patrón excelente para:
- Separar lógica de negocio de componentes UI
- Reutilizar funciones en múltiples componentes
- Mantener un estado de loading centralizado

![Arquitectura del Hook useAuthApi](C:/Users/Yaorj/.gemini/antigravity/brain/20f7f592-536b-440e-9bc4-6c036b571ce0/hook_architecture_diagram_1767766028937.png)

---

## 🔍 Análisis Línea por Línea

### **1. Interfaces TypeScript (Líneas 8-40)**

```typescript
interface Messages {
  success?: string,
  errorTitle?: string,
  error?: string
};
```

**¿Qué hace?**
- Define la estructura de mensajes personalizables
- El `?` significa que son **opcionales** (pueden o no estar presentes)

**TypeScript aquí:**
- `interface`: Contrato que define la forma de un objeto
- `?`: Propiedad opcional
- `string`: Tipo de dato primitivo

---

```typescript
interface ApiResponse<T = any> {
  ok: boolean,
  data: T,
  message?: string,
  token?: string,
};
```

**¿Qué hace?**
- Define la estructura genérica de respuestas de la API
- `<T = any>`: **Generic Type** - permite reutilizar la interfaz con diferentes tipos de datos

**TypeScript avanzado:**
- `T`: Variable de tipo (como una variable pero para tipos)
- `= any`: Valor por defecto si no se especifica el tipo
- Ejemplo de uso: `ApiResponse<Iuser>` o `ApiResponse<string[]>`

---

### **2. Estado del Hook (Línea 45)**

```typescript
const [loading, setLoading] = useState<boolean>(false);
```

**¿Qué hace?**
- Crea un estado para saber si hay una petición en curso
- `<boolean>`: TypeScript sabe que solo puede ser `true` o `false`

**Patrón:**
- Estado compartido por todas las funciones del hook
- Se activa al inicio de cada petición
- Se desactiva en el `finally` (siempre se ejecuta)

---

### **3. Función `showError` (Líneas 49-55)**

```typescript
const showError = useCallback((titulo: string, mensaje: string) => {
  Swal.fire({
    icon: "error",
    title: titulo,
    text: mensaje,
  });
}, []);
```

**¿Qué hace?**
- Muestra alertas de error con SweetAlert2
- `useCallback`: Memoriza la función para evitar recrearla en cada render

**TypeScript:**
- `(titulo: string, mensaje: string)`: Parámetros tipados
- `=> void`: No retorna nada (implícito)

**Optimización:**
- El array vacío `[]` significa que la función nunca cambia
- Buena práctica: reutilizar en lugar de duplicar código

---

### **4. Función [login](file:///c:/Users/Yaorj/Documents/GOSYT/RedConectada/frontend/src/hooks/UseAuthApi.ts#29-33) (Líneas 59-96)**

#### **Firma de la función:**
```typescript
const login = useCallback(async (
  payload: loginPayload, 
  mensajes: Messages = {}
): Promise<ApiResponseLogin> => {
```

**Desglose TypeScript:**
- `async`: La función es asíncrona (usa `await`)
- `payload: loginPayload`: Objeto con `email` y `password`
- `mensajes: Messages = {}`: Parámetro opcional con valor por defecto
- `Promise<ApiResponseLogin>`: Retorna una promesa que resuelve a [ApiResponseLogin](file:///c:/Users/Yaorj/Documents/GOSYT/RedConectada/frontend/src/hooks/UseAuthApi.ts#23-27)

#### **Flujo de ejecución:**

![Flujo Try-Catch-Finally](C:/Users/Yaorj/.gemini/antigravity/brain/20f7f592-536b-440e-9bc4-6c036b571ce0/try_catch_finally_flow_1767766086169.png)

```typescript
setLoading(true);  // 1. Activar loading
try {
  const result = await peticionAuth(...);  // 2. Hacer petición
  return result.data;  // 3. Retornar datos
} catch (err) {
  showError(...);  // 4. Mostrar error
  throw err;  // 5. Re-lanzar para que el componente lo maneje
} finally {
  setLoading(false);  // 6. SIEMPRE desactivar loading
}
```

**Patrón try-catch-finally:**
- `try`: Código que puede fallar
- `catch`: Manejo de errores
- `finally`: Se ejecuta SIEMPRE (éxito o error)

---

### **5. Manejo de Errores TypeScript (Líneas 87-92)**

```typescript
catch (err: unknown) {
  const errorTitle = mensajes?.errorTitle ?? "Error"
  const errorMessage = err instanceof Error ? err.message : "Error Login";
  showError(errorTitle, errorMessage);
  throw err;
}
```

**Conceptos TypeScript:**

1. **`err: unknown`**: Tipo más seguro que `any`
   - No puedes acceder a propiedades sin verificar primero
   
2. **`mensajes?.errorTitle`**: Optional chaining
   - Si `mensajes` es `null/undefined`, retorna `undefined`
   - Evita errores de "Cannot read property of undefined"

3. **`??` (Nullish coalescing)**:
   - Si el valor izquierdo es `null` o `undefined`, usa el derecho
   - Diferente de `||` que también considera `""`, `0`, `false`

4. **`instanceof Error`**: Type guard
   - Verifica si `err` es una instancia de [Error](file:///c:/Users/Yaorj/Documents/GOSYT/RedConectada/frontend/src/hooks/UseAuthApi.ts#201-202)
   - TypeScript ahora sabe que `err.message` existe

---

## 🔄 Patrón de Duplicación Actual

### **Problema identificado:**

Todas tus funciones ([login](file:///c:/Users/Yaorj/Documents/GOSYT/RedConectada/frontend/src/hooks/UseAuthApi.ts#29-33), `registerAdmin`, `updateProfile`, etc.) tienen **código casi idéntico**:

![Comparación de Refactorización](C:/Users/Yaorj/.gemini/antigravity/brain/20f7f592-536b-440e-9bc4-6c036b571ce0/code_refactoring_comparison_1767766067193.png)

```typescript
// Se repite en TODAS las funciones:
setLoading(true);
try {
  const result = await peticionAuth(...);
  if (mensajes?.success) {
    Swal.fire({ /* toast */ });
  }
  return result.data;
} catch (err) {
  showError(...);
  throw err;
} finally {
  setLoading(false);
}
```

---

## 💡 Sugerencias de Optimización

### **1. Crear función genérica reutilizable**

![Concepto de Generics en TypeScript](C:/Users/Yaorj/.gemini/antigravity/brain/20f7f592-536b-440e-9bc4-6c036b571ce0/typescript_generics_flow_1767766046855.png)

```typescript
// Función helper que encapsula la lógica común
const executeApiCall = useCallback(async <T>(
  endpoint: string,
  payload: any,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  mensajes: Messages = {},
  dataExtractor?: (result: any) => T
): Promise<T> => {
  setLoading(true);
  
  try {
    const result = await peticionAuth(endpoint, payload, {
      method,
      onErrorMessage: (data) => data?.message ?? mensajes.error ?? 'Error',
      onSuccessMessage: (data) => data?.message ?? mensajes.success ?? 'Éxito',
    });

    // Mostrar toast de éxito si se proporciona mensaje
    if (mensajes?.success) {
      Swal.fire({
        icon: 'success',
        title: mensajes.success,
        toast: true,
        position: 'top-end',
        timer: 2000,
        showConfirmButton: false
      });
    }

    // Permitir extracción personalizada de datos
    return dataExtractor ? dataExtractor(result) : result.data;
    
  } catch (err: unknown) {
    const errorTitle = mensajes?.errorTitle ?? 'Error';
    const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
    showError(errorTitle, errorMessage);
    throw err;
  } finally {
    setLoading(false);
  }
}, [showError]);
```

### **2. Simplificar funciones usando el helper**

```typescript
// ANTES: ~30 líneas
const login = useCallback(async (payload: loginPayload, mensajes: Messages = {}) => {
  setLoading(true);
  try {
    const result = await peticionAuth("login-users", payload, {
      method: "POST",
      onErrorMessage: (data) => data?.message ?? "Error de login",
      onSuccessMessage: (data) => data?.message ?? mensajes.success ?? "Login exitoso",
    });
    if (mensajes?.success) {
      Swal.fire({ /* ... */ });
    }
    return result.data;
  } catch (err: unknown) {
    // ...
  } finally {
    setLoading(false);
  }
}, [showError]);

// DESPUÉS: ~3 líneas
const login = useCallback(async (payload: loginPayload, mensajes: Messages = {}) => {
  return executeApiCall<ApiResponseLogin>(
    'login-users',
    payload,
    'POST',
    mensajes
  );
}, [executeApiCall]);
```

### **3. Refactorizar `registerEmployee`**

```typescript
// ANTES:
const registerEmployee = useCallback(async (payload, mensajes = {}) => {
  // ... 30 líneas de código duplicado
  return result?.data?.result?.user;  // Extracción compleja
}, [showError]);

// DESPUÉS:
const registerEmployee = useCallback(async (
  payload: FormData | Record<string, string | File | null>, 
  mensajes: Messages = {}
): Promise<Iuser> => {
  return executeApiCall<Iuser>(
    'register-user',
    payload,
    'POST',
    mensajes,
    (result) => result?.data?.result?.user  // Extractor personalizado
  );
}, [executeApiCall]);
```

---

## 📊 Comparación de Mejoras

| Aspecto | Antes | Después |
|---------|-------|---------|
| Líneas totales | ~235 | ~150 |
| Código duplicado | 5 bloques idénticos | 0 |
| Mantenibilidad | Baja (cambios en 5 lugares) | Alta (cambios en 1 lugar) |
| Type safety | Buena | Excelente (generics) |
| Legibilidad | Media | Alta |

---

## 🎓 Conceptos TypeScript Avanzados Usados

### **1. Generics (`<T>`)**
```typescript
function executeApiCall<T>(...): Promise<T>
```
- Permite reutilizar código con diferentes tipos
- TypeScript infiere el tipo automáticamente

### **2. Union Types**
```typescript
payload: FormData | Record<string, string | File | null>
```
- El payload puede ser FormData O un objeto
- `|` significa "o" (union)

### **3. Type Guards**
```typescript
if (err instanceof Error) {
  // TypeScript sabe que err.message existe
}
```

### **4. Optional Chaining & Nullish Coalescing**
```typescript
mensajes?.errorTitle ?? "Error"
```
- `?.`: Acceso seguro a propiedades
- `??`: Valor por defecto solo para null/undefined

### **5. Function Types**
```typescript
dataExtractor?: (result: any) => T
```
- Función opcional que transforma el resultado
- Permite personalización sin duplicar código

---

## 🚀 Código Refactorizado Completo

```typescript
import { useCallback, useState } from "react";
import Swal from "sweetalert2";
import { peticionAuth } from "../utils/PeticionAuth.js";
import type { Iuser } from "../types/auth.js"

// Interfaces (sin cambios)
interface Messages {
  success?: string,
  errorTitle?: string,
  error?: string
};

interface ApiResponse<T = any> {
  ok: boolean,
  data: T,
  message?: string,
  token?: string,
};

interface ApiResponseLogin {
  token: string,
  user: Iuser,
}

interface loginPayload {
  email: string,
  password: string,
};

interface registerPayload extends Iuser { };

interface updateResponse {
  user?: Iuser,
};

export function useAuthApi() {
  const [loading, setLoading] = useState<boolean>(false);

  // Helper para mostrar errores
  const showError = useCallback((titulo: string, mensaje: string) => {
    Swal.fire({
      icon: "error",
      title: titulo,
      text: mensaje,
    });
  }, []);

  // Helper para mostrar toast de éxito
  const showSuccessToast = useCallback((message: string) => {
    Swal.fire({
      icon: 'success',
      title: message,
      toast: true,
      position: 'top-end',
      timer: 2000,
      showConfirmButton: false
    });
  }, []);

  // 🎯 FUNCIÓN GENÉRICA REUTILIZABLE
  const executeApiCall = useCallback(async <T>(
    endpoint: string,
    payload: any,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    mensajes: Messages = {},
    dataExtractor?: (result: any) => T
  ): Promise<T> => {
    setLoading(true);
    
    try {
      const result = await peticionAuth(endpoint, payload, {
        method,
        onErrorMessage: (data) => data?.message ?? mensajes.error ?? 'Error',
        onSuccessMessage: (data) => data?.message ?? mensajes.success ?? 'Éxito',
      });

      if (mensajes?.success) {
        showSuccessToast(mensajes.success);
      }

      return dataExtractor ? dataExtractor(result) : result.data;
      
    } catch (err: unknown) {
      const errorTitle = mensajes?.errorTitle ?? 'Error';
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      showError(errorTitle, errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [showError, showSuccessToast]);

  // ✨ FUNCIONES SIMPLIFICADAS

  const login = useCallback(async (
    payload: loginPayload, 
    mensajes: Messages = {}
  ): Promise<ApiResponseLogin> => {
    return executeApiCall<ApiResponseLogin>(
      'login-users',
      payload,
      'POST',
      mensajes
    );
  }, [executeApiCall]);

  const registerAdmin = useCallback(async (
    payload: registerPayload | FormData, 
    mensajes: Messages = {}
  ): Promise<ApiResponse<any>> => {
    return executeApiCall<ApiResponse<any>>(
      'register-admin',
      payload,
      'POST',
      mensajes
    );
  }, [executeApiCall]);

  const updateProfile = useCallback(async (
    id: string | undefined, 
    payload: FormData | Record<string, string | File | null>, 
    mensajes: Messages = {}
  ): Promise<updateResponse> => {
    if (!id) throw new Error('ID de usuario requerido');
    
    return executeApiCall<updateResponse>(
      `update-user/${id}`,
      payload,
      'PUT',
      mensajes
    );
  }, [executeApiCall]);

  const registerEmployee = useCallback(async (
    payload: FormData | Record<string, string | File | null>, 
    mensajes: Messages = {}
  ): Promise<Iuser> => {
    return executeApiCall<Iuser>(
      'register-user',
      payload,
      'POST',
      mensajes,
      (result) => result?.data?.result?.user
    );
  }, [executeApiCall]);

  const getAllUsersByCompany = useCallback(async (
    companyId: string, 
    mensajes: Messages = {}
  ) => {
    return executeApiCall(
      `users-company/${companyId}`,
      null,
      'GET',
      mensajes,
      (result) => result.data.result ?? result.data
    );
  }, [executeApiCall]);

  return {
    loading,
    login,
    registerAdmin,
    updateProfile,
    registerEmployee,
    getAllUsersByCompany,
  };
}
```

---

## 📈 Beneficios de la Refactorización

### **1. Reducción de código**
- **Antes:** ~235 líneas
- **Después:** ~150 líneas
- **Ahorro:** 36% menos código

### **2. Mantenibilidad**
- Cambiar lógica de loading: 1 lugar en vez de 5
- Cambiar formato de toast: 1 lugar en vez de 5
- Agregar logging: 1 lugar en vez de 5

### **3. Consistencia**
- Todos los errores se manejan igual
- Todos los toasts se ven igual
- Todas las funciones tienen la misma estructura

### **4. Type Safety mejorado**
- Generics aseguran tipos correctos en retorno
- Menos `any`, más tipos específicos
- IntelliSense más preciso

### **5. Testabilidad**
- Función `executeApiCall` se puede testear una vez
- Mocks más simples
- Menos casos de prueba duplicados

---

## 🎯 Próximos Pasos Sugeridos

### **1. Separar concerns**
```typescript
// hooks/useApiCall.ts - Lógica genérica de API
// hooks/useAuthApi.ts - Funciones específicas de auth
```

### **2. Agregar retry logic**
```typescript
const executeApiCall = async (..., retries = 3) => {
  for (let i = 0; i < retries; i++) {
    try {
      return await peticionAuth(...);
    } catch (err) {
      if (i === retries - 1) throw err;
      await delay(1000 * (i + 1)); // Backoff exponencial
    }
  }
};
```

### **3. Agregar cancelación**
```typescript
// Usar AbortController para cancelar peticiones
const controller = new AbortController();
```

### **4. Mejorar tipos**
```typescript
// Crear tipos más específicos en lugar de 'any'
type ApiMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';
type DataExtractor<T> = (result: ApiResponse) => T;
```

---

## ✅ Resumen

### **Tu código actual:**
- ✅ Funciona correctamente
- ✅ Usa TypeScript apropiadamente
- ✅ Maneja errores bien
- ⚠️ Tiene mucha duplicación
- ⚠️ Difícil de mantener a largo plazo

### **Con la refactorización:**
- ✅ Todo lo anterior
- ✅ DRY (Don't Repeat Yourself)
- ✅ Más fácil de mantener
- ✅ Más fácil de testear
- ✅ Mejor uso de TypeScript generics

### **Conceptos que dominas:**
1. Custom hooks
2. TypeScript interfaces
3. Async/await
4. Error handling
5. Optional parameters
6. Type guards

### **Conceptos para profundizar:**
1. Generics avanzados
2. Utility types (`Partial<T>`, `Pick<T>`, etc.)
3. Function overloading
4. Discriminated unions
5. Template literal types
