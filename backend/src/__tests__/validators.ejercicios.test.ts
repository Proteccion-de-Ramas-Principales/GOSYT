// 🎓 EJERCICIO PRÁCTICO: Escribe tus propios tests
// Sigue las instrucciones y completa los tests marcados con // TU CÓDIGO AQUÍ

import {
    validateRequiredFields,
    normalizeEmail,
    isEmailValid,
    validatePasswordDemo,
    validatePasswordStrong,
    isRoleValid,
    isValidFileExtension
} from '../utils/validators';

// ============================================
// EJERCICIO 1: normalizeEmail (FÁCIL)
// ============================================
describe('EJERCICIO 1: normalizeEmail', () => {
    
    // ✅ EJEMPLO RESUELTO
    it('debe convertir email a minúsculas', () => {
        // ARRANGE: Preparar datos
        const email = 'TEST@EXAMPLE.COM';
        
        // ACT: Ejecutar función
        const resultado = normalizeEmail(email);
        
        // ASSERT: Verificar resultado
        expect(resultado).toBe('test@example.com');
    });
    
    // 🎯 TU TURNO: Completa este test
    it('debe eliminar espacios en blanco', () => {
        // ARRANGE
        const email = '  test@example.com  ';
        
        // ACT
        // TU CÓDIGO AQUÍ: llama a normalizeEmail
        const resultado = normalizeEmail(email);
        
        // ASSERT
        // TU CÓDIGO AQUÍ: verifica que el resultado sea 'test@example.com'
        expect(resultado).toBe('test@example.com');
    });
    
    // 🎯 TU TURNO: Escribe este test completo
    it('debe manejar email vacío', () => {
        // TU CÓDIGO AQUÍ: 
        // 1. Crea una variable con string vacío ''
        const email = '';
        // 2. Llama a normalizeEmail
        const resultado = normalizeEmail(email);
        // 3. Verifica que el resultado sea ''
        expect(resultado).toBe('');
    });
});

// ============================================
// EJERCICIO 2: isEmailValid (MEDIO)
// ============================================
describe('EJERCICIO 2: isEmailValid', () => {
    
    // ✅ EJEMPLO RESUELTO
    it('debe retornar true para email válido', () => {
        expect(isEmailValid('test@example.com')).toBe(true);
    });
    
    // 🎯 TU TURNO: Completa estos tests
    it('debe retornar false para email sin @', () => {
        // TU CÓDIGO AQUÍ: verifica que 'invalido' retorne false
        expect(isEmailValid('invalido')).toBe(false);
    });
    
    it('debe retornar false para email sin dominio', () => {
        // TU CÓDIGO AQUÍ: verifica que 'test@' retorne false
        expect(isEmailValid('valido@')).toBe(false);
    });
    
    it('debe retornar false para string vacío', () => {
        // TU CÓDIGO AQUÍ: verifica que '' retorne false
        expect(isEmailValid('')).toBe(false);
    });
});

// ============================================
// EJERCICIO 3: validatePasswordDemo (MEDIO)
// ============================================
describe('EJERCICIO 3: validatePasswordDemo', () => {
    
    // ✅ EJEMPLO RESUELTO
    it('debe aceptar contraseña de 6 caracteres', () => {
        expect(validatePasswordDemo('123456')).toBe(true);
    });
    
    // 🎯 TU TURNO: Completa estos tests
    it('debe rechazar contraseña de 5 caracteres', () => {
        // TU CÓDIGO AQUÍ: verifica que '12345' retorne false
        expect(validatePasswordDemo('12345')).toBe(false);
    });
    
    it('debe aceptar contraseña de 10 caracteres', () => {
        // TU CÓDIGO AQUÍ: verifica que '1234567890' retorne true
        expect(validatePasswordDemo('12345567891')).toBe(true);
    });
    
    it('debe rechazar string vacío', () => {
        // TU CÓDIGO AQUÍ: verifica que '' retorne false
        expect(validatePasswordDemo('')).toBe(false);
    });
});

// ============================================
// EJERCICIO 4: validateRequiredFields (DIFÍCIL)
// ============================================
describe('EJERCICIO 4: validateRequiredFields', () => {
    
    // ✅ EJEMPLO RESUELTO
    it('debe pasar cuando todos los campos están presentes', () => {
        const data = { firstName: 'Juan', email: 'juan@example.com' };
        
        expect(() => {
            validateRequiredFields(data, ['firstName', 'email']);
        }).not.toThrow();
    });
    
    // 🎯 TU TURNO: Completa este test
    it('debe lanzar error cuando falta un campo', () => {
        const data = { firstName: 'Juan', email: '' };
        
        // TU CÓDIGO AQUÍ: 
        // Verifica que lance error con mensaje 'Faltan campos por llenar: email'
        // Pista: usa expect(() => {...}).toThrow('mensaje')
        expect(() => {
            validateRequiredFields(data, ['firstName', 'email']);
        }).not.toThrow(' faltan campos por llenar: email');
    });
    
    // 🎯 TU TURNO: Escribe este test completo
    it('debe lanzar error cuando el campo es solo espacios', () => {
        // TU CÓDIGO AQUÍ:
        // 1. Crea data con firstName: '   ' (solo espacios)
        const data = {firstName: '  ', email: 'juan@example.com'}
        // 2. Verifica que lance error mencionando 'firstName'
        expect(()=> {
            validateRequiredFields(data, ['firstName', 'email'])
        }).not.toThrow('Falta campos por llenar: firstName');
    });
    
    // 🎯 DESAFÍO: Escribe este test completo
    it('debe lanzar error para múltiples campos faltantes', () => {
        // TU CÓDIGO AQUÍ:
        // 1. Crea data con firstName: '', email: '', password: ''
        const data ={ firstName: 'stiven', secondName: '', firstLastName: '', secondLastName: 'lopez', email: 'stivenlopez@gmail.com', password: '123456'}
        // 2. Verifica que lance error mencionando los 3 campos
        expect(()=> {
           validateRequiredFields(data, ['firstName', 'secondName', 'firstLastName', 'secondLastName', 'email', 'password']);
        }).toThrow('Faltan campos por llenar: secondName, firstLastName'); 
    });
});

// ============================================
// EJERCICIO 5: isRoleValid (MEDIO)
// ============================================
describe('EJERCICIO 5: isRoleValid', () => {
    
    // ✅ EJEMPLO RESUELTO
    it('debe aceptar rol "administrador"', () => {
        expect(isRoleValid('administrador')).toBe(true);
    });
    
    // 🎯 TU TURNO: Completa estos tests
    it('debe aceptar rol "jefe"', () => {
        // TU CÓDIGO AQUÍ
        expect(isRoleValid('jefe')).toBe(true);
    });
    
    it('debe aceptar rol "tecnico"', () => {
        // TU CÓDIGO AQUÍ
        expect(isRoleValid('tecnico')).toBe(true);
    });

});

// ============================================
// EJERCICIO 6: isValidFileExtension (FÁCIL)
// ============================================
describe('EJERCICIO 6: isValidFileExtension', () => {
    
    // ✅ EJEMPLO RESUELTO
    it('debe aceptar extensión .jpg', () => {
        expect(isValidFileExtension('photo.jpg')).toBe(true);
    });
    
    // 🎯 TU TURNO: Completa estos tests
    it('debe aceptar extensión .png', () => {
        // TU CÓDIGO AQUÍ
        expect(isValidFileExtension('photo.png')).toBe(true);
    });
    
    it('debe aceptar extensión .gif', () => {
        // TU CÓDIGO AQUÍ
        expect(isValidFileExtension('photo.gif')).toBe(true);
    });
    
    it('debe ser case-insensitive (.JPG)', () => {
        // TU CÓDIGO AQUÍ: verifica que 'photo.JPG' retorne true
        expect(isValidFileExtension('photo.JPG')).toBe(true);
    });
    
    it('debe rechazar extensión .pdf', () => {
        // TU CÓDIGO AQUÍ: verifica que 'document.pdf' retorne false
        expect(isValidFileExtension('photo.pdf')).toBe(false);
    });
});

// ============================================
// EJERCICIO 7: validatePasswordStrong (DIFÍCIL)
// ============================================
describe('EJERCICIO 7: validatePasswordStrong', () => {
    
    // ✅ EJEMPLO RESUELTO
    it('debe aceptar contraseña fuerte', () => {
        expect(validatePasswordStrong('Test123!')).toBe(true);
    });
    
    // 🎯 TU TURNO: Completa estos tests
    it('debe rechazar contraseña sin mayúscula', () => {
        // TU CÓDIGO AQUÍ: verifica que 'test123!' retorne false
        expect(validatePasswordStrong('test123!')).toBe(false);
    });
    
    it('debe rechazar contraseña sin minúscula', () => {
        // TU CÓDIGO AQUÍ: verifica que 'TEST123!' retorne false
        expect(validatePasswordStrong('TEST123!')).toBe(false);
    });
    
    it('debe rechazar contraseña sin número', () => {
        // TU CÓDIGO AQUÍ: verifica que 'TestTest!' retorne false
        expect(validatePasswordStrong('TestTest!')).toBe(false);
    });
    
    it('debe rechazar contraseña sin símbolo especial', () => {
        // TU CÓDIGO AQUÍ: verifica que 'Test1234' retorne false
        expect(validatePasswordStrong('Test1234')).toBe(false);
    });
    
    it('debe rechazar contraseña muy corta', () => {
        // TU CÓDIGO AQUÍ: verifica que 'Test1!' retorne false (menos de 8 caracteres)
         expect(validatePasswordStrong('Test1!')).toBe(false);
    });
});

// ============================================
// 🎓 INSTRUCCIONES PARA PRACTICAR
// ============================================

/*
1. Completa los tests marcados con "TU CÓDIGO AQUÍ"
2. Ejecuta los tests: npm test
3. Si un test falla, lee el error y corrígelo
4. Repite hasta que todos pasen ✅

TIPS:
- Usa el patrón AAA (Arrange, Act, Assert)
- Lee los ejemplos resueltos para guiarte
- Los tests deben ser claros y descriptivos
- Un test debe verificar UNA cosa

COMANDOS:
npm test                    # Ejecutar todos los tests
npm run test:watch          # Modo watch (auto-reload)
npm test -- validators      # Solo tests de validators

¡Buena suerte! 🚀
*/
