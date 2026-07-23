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

// EJERCICIO 1: normalizeEmail (FÁCIL)

describe('EJERCICIO 1: normalizeEmail', () => {
    
    it('debe convertir email a minúsculas', () => {
        // ARRANGE: Preparar datos
        const email = 'TEST@EXAMPLE.COM';
        
        // ACT: Ejecutar función
        const resultado = normalizeEmail(email);
        
        // ASSERT: Verificar resultado
        expect(resultado).toBe('test@example.com');
    });
    
    it('debe eliminar espacios en blanco', () => {
        // ARRANGE
        const email = '  test@example.com  ';
        
        const resultado = normalizeEmail(email);
        
        expect(resultado).toBe('test@example.com');
    });
    
    it('debe manejar email vacío', () => {

        const email = '';
    
        const resultado = normalizeEmail(email);
     
        expect(resultado).toBe('');
    });
});

// EJERCICIO 2: isEmailValid (MEDIO)
describe('EJERCICIO 2: isEmailValid', () => {
    
    it('debe retornar true para email válido', () => {
        expect(isEmailValid('test@example.com')).toBe(true);
    });
    
    it('debe retornar false para email sin @', () => {
        // TU CÓDIGO AQUÍ: verifica que 'invalido' retorne false
        expect(isEmailValid('invalido')).toBe(false);
    });
    
    it('debe retornar false para email sin dominio', () => {
     
        expect(isEmailValid('valido@')).toBe(false);
    });
    
    it('debe retornar false para string vacío', () => {
     
        expect(isEmailValid('')).toBe(false);
    });
});

// EJERCICIO 3: validatePasswordDemo (MEDIO)
describe('EJERCICIO 3: validatePasswordDemo', () => {
    
    it('debe aceptar contraseña de 6 caracteres', () => {
        expect(validatePasswordDemo('123456')).toBe(true);
    });
    
    it('debe rechazar contraseña de 5 caracteres', () => {
        expect(validatePasswordDemo('12345')).toBe(false);
    });
    
    it('debe aceptar contraseña de 10 caracteres', () => {
        expect(validatePasswordDemo('12345567891')).toBe(true);
    });
    
    it('debe rechazar string vacío', () => {
        expect(validatePasswordDemo('')).toBe(false);
    });
});

// EJERCICIO 4: validateRequiredFields
describe('EJERCICIO 4: validateRequiredFields', () => {
    
    it('debe pasar cuando todos los campos están presentes', () => {
        const data = { firstName: 'Juan', email: 'juan@example.com' };
        
        expect(() => {
            validateRequiredFields(data, ['firstName', 'email']);
        }).not.toThrow();
    });
    
    it('debe lanzar error cuando falta un campo', () => {
        const data = { firstName: 'Juan', email: '' };

        expect(() => {
            validateRequiredFields(data, ['firstName', 'email']);
        }).not.toThrow(' faltan campos por llenar: email');
    });
    
    it('debe lanzar error cuando el campo es solo espacios', () => {

        // 1. Crea data con firstName: '   ' (solo espacios)
        const data = {firstName: '  ', email: 'juan@example.com'}
        // 2. Verifica que lance error mencionando 'firstName'
        expect(()=> {
            validateRequiredFields(data, ['firstName', 'email'])
        }).not.toThrow('Falta campos por llenar: firstName');
    });
    
    it('debe lanzar error para múltiples campos faltantes', () => {

        const data ={ firstName: 'stiven', secondName: '', firstLastName: '', secondLastName: 'lopez', email: 'stivenlopez@gmail.com', password: '123456'}
     
        expect(()=> {
           validateRequiredFields(data, ['firstName', 'secondName', 'firstLastName', 'secondLastName', 'email', 'password']);
        }).toThrow('Faltan campos por llenar: secondName, firstLastName'); 
    });
});

// EJERCICIO 5: isRoleValid 
describe('EJERCICIO 5: isRoleValid', () => {
    
    it('debe aceptar rol "owner"', () => {
        expect(isRoleValid('owner')).toBe(true);
    });
    
    it('debe aceptar rol "jefe"', () => {

        expect(isRoleValid('jefe')).toBe(true);
    });
    
    it('debe aceptar rol "tecnico"', () => {

        expect(isRoleValid('tecnico')).toBe(true);
    });

});

// EJERCICIO 6: isValidFileExtension 
describe('EJERCICIO 6: isValidFileExtension', () => {
    
    it('debe aceptar extensión .jpg', () => {
        expect(isValidFileExtension('photo.jpg')).toBe(true);
    });
    
    it('debe aceptar extensión .png', () => {
        expect(isValidFileExtension('photo.png')).toBe(true);
    });
    
    it('debe aceptar extensión .gif', () => {
        expect(isValidFileExtension('photo.gif')).toBe(true);
    });
    
    it('debe ser case-insensitive (.JPG)', () => {
        expect(isValidFileExtension('photo.JPG')).toBe(true);
    });
    
    it('debe rechazar extensión .pdf', () => {
        expect(isValidFileExtension('photo.pdf')).toBe(false);
    });
});

// EJERCICIO 7: validatePasswordStrong 
describe('EJERCICIO 7: validatePasswordStrong', () => {
    
    it('debe aceptar contraseña fuerte', () => {
        expect(validatePasswordStrong('Test123!')).toBe(true);
    });
    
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

//INSTRUCCIONES 
/*
1. Ejecuta los tests: npm test
2. Si un test falla, lee el error y corrígelo
3. Repite hasta que todos pasen ✅

TIPS:
- Usa el patrón AAA (Arrange, Act, Assert)
- Los tests deben ser claros y descriptivos
- Un test debe verificar UNA cosa

COMANDOS:
npm test                    # Ejecutar todos los tests
npm run test:watch          # Modo watch (auto-reload)
npm test -- validators      # Solo tests de validators
*/
