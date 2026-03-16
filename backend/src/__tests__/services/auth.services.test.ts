import { validateRequiredFields, isEmailValid } from '../../utils/validators';

describe('Auth Services - Validators', () => {
    
    describe('validateRequiredFields', () => {
        it('debe no lanzar error si todos los campos requeridos están presentes', () => {
            const data = { nombre: 'Juan', email: 'juan@test.com' };
            expect(() => validateRequiredFields(data, ['nombre', 'email'])).not.toThrow();
        });

        it('debe lanzar BadRequest si falta un campo requerido', () => {
            const data = { nombre: 'Juan' };
            expect(() => validateRequiredFields(data, ['nombre', 'email'])).toThrow('Faltan campos por llenar: email');
        });
    });

    describe('isEmailValid', () => {
        it('debe retornar true para un email válido', () => {
            expect(isEmailValid('test@test.com')).toBe(true);
            expect(isEmailValid('user.name+tag@domain.co')).toBe(true);
        });

        it('debe retornar false para un email inválido', () => {
            expect(isEmailValid('test@test')).toBe(false);
            expect(isEmailValid('test.com')).toBe(false);
            expect(isEmailValid(' test@test.com ')).toBe(false);
        });
    });
});
