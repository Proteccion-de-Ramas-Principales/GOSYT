# 🧪 Guía GOSYT: Cómo escribir Tests Unitarios (Sin IA)

Hacer tests unitarios es como poner "vallas de seguridad" a tu código. Aquí tienes lo esencial para que puedas hacerlo solo, usando los patrones que ya configuramos en GOSYT.

## 1. La Estructura Básica (Jest)

Todo test sigue el patrón **AAA**: *Arrange* (Preparar), *Act* (Actuar), *Assert* (Verificar).

```typescript
describe('Nombre del Servicio o Clase', () => {
    
    it('debe hacer X cuando sucede Y', async () => {
        // 1. Arrange: Prepara los datos
        const dato = 'test';

        // 2. Act: Llama a la función que quieres probar
        const resultado = miFuncion(dato);

        // 3. Assert: Verifica que el resultado sea el esperado
        expect(resultado).toBe('valor esperado');
    });

});
```

## 2. El Arte del Mocking (Simulación)

En un **test unitario**, no queremos tocar la base de datos real ni servicios externos (como Stripe o Cloudinary). Para eso usamos `jest.mock`.

### ¿Por qué mockear?
- Para que los tests sean **rápidos**.
- Para que no dependan de que el servidor de DB esté prendido.
- Para probar errores (como "falla la DB") sin que falle de verdad.

### Ejemplo Real (Lo que hicimos hoy):
Si tu servicio usa `UserPg` (Sequelize) y `jsonwebtoken`, los "engañamos" así:

```typescript
// Al principio del archivo
jest.mock('../../models/postgreSQL/User.pg'); // Mockea el modelo
jest.mock('jsonwebtoken'); // Mockea la librería JWT

// Dentro del test, le dices qué debe devolver:
(UserPg.findByPk as jest.Mock).mockResolvedValue({ id: 1, name: 'Juan' });
```

## 3. Probando el "Camino Feliz" vs "Camino Triste"

No solo pruebes que todo sale bien. Los mejores programadores prueban los errores:

1.  **Camino Feliz**: El usuario pone todo bien -> Retorna 200/Token.
2.  **Camino Triste**:
    *   Falta un campo -> ¿Lanza `BadRequest`?
    *   Token expirado -> ¿Lanza `Unauthorized`?
    *   Usuario no existe -> ¿Lanza `NotFound`?

## 4. Cómo probar Errores (Async)

Cuando una función lanza un error (throw), el test se hace así:

```typescript
it('debe lanzar error si no hay token', async () => {
    // Usamos try/catch para capturar el error y verificarlo
    try {
        await authServices.refreshToken('');
        fail('No debería llegar aquí'); // Si llega aquí, el test falla
    } catch (error: any) {
        expect(error.statusCode).toBe(401); // Verificamos el código HTTP
        expect(error.message).toBe('Mensaje esperado');
    }
});
```

## 5. Comandos Útiles

Ejecuta esto en tu terminal (`backend/`):

*   `npm test`: Corre todos los tests.
*   `npm test ruta/al/archivo.test.ts`: Corre solo un archivo (ahorra tiempo).
*   `npm run test:watch`: Se queda escuchando cambios y corre el test automáticamente al guardar.

---

**Regla de Oro**: Si el test es difícil de escribir, probablemente tu función es demasiado larga o compleja. ¡Intenta dividirla!
