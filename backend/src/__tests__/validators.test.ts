import {
    validateRequiredFields,
    normalizeEmail,
    isEmailValid,
    validatePasswordDemo,
    validatePasswordStrong,
    isRoleValid,
    isValidFileExtension
} from '../utils/validators';

describe('Validators - validateRequiredFields', () => {
    it('should pass when all required fields are present', () => {
        const data = { firstName: 'Juan', email: 'juan@example.com', password: '123456' };
        expect(() => validateRequiredFields(data, ['firstName', 'email', 'password'])).not.toThrow();
    });

    it('should throw error when a field is missing', () => {
        const data = { firstName: 'Juan', email: '' };
        expect(() => validateRequiredFields(data, ['firstName', 'email', 'password']))
            .toThrow('Faltan campos por llenar: email, password');
    });

    it('should throw error when field is only whitespace', () => {
        const data = { firstName: '   ', email: 'test@example.com' };
        expect(() => validateRequiredFields(data, ['firstName', 'email']))
            .toThrow('Faltan campos por llenar: firstName');
    });

    it('should throw error for multiple missing fields', () => {
        const data = { firstName: '' };
        expect(() => validateRequiredFields(data, ['firstName', 'email', 'password']))
            .toThrow('Faltan campos por llenar: firstName, email, password');
    });
});

describe('Validators - normalizeEmail', () => {
    it('should convert email to lowercase', () => {
        expect(normalizeEmail('TEST@EXAMPLE.COM')).toBe('test@example.com');
    });

    it('should trim whitespace', () => {
        expect(normalizeEmail('  test@example.com  ')).toBe('test@example.com');
    });

    it('should handle both trim and lowercase', () => {
        expect(normalizeEmail('  TEST@Example.COM  ')).toBe('test@example.com');
    });

    it('should handle empty string', () => {
        expect(normalizeEmail('')).toBe('');
    });
});

describe('Validators - isEmailValid', () => {
    it('should return true for valid emails', () => {
        expect(isEmailValid('test@example.com')).toBe(true);
        expect(isEmailValid('user.name@domain.co')).toBe(true);
        expect(isEmailValid('user+tag@example.org')).toBe(true);
    });

    it('should return false for invalid emails', () => {
        expect(isEmailValid('invalid-email')).toBe(false);
        expect(isEmailValid('missing@domain')).toBe(false);
        expect(isEmailValid('@example.com')).toBe(false);
        expect(isEmailValid('user@')).toBe(false);
        expect(isEmailValid('')).toBe(false);
    });
});

describe('Validators - validatePasswordDemo', () => {
    it('should return true for passwords with 6+ characters', () => {
        expect(validatePasswordDemo('123456')).toBe(true);
        expect(validatePasswordDemo('abcdefg')).toBe(true);
    });

    it('should return false for passwords with less than 6 characters', () => {
        expect(validatePasswordDemo('12345')).toBe(false);
        expect(validatePasswordDemo('abc')).toBe(false);
        expect(validatePasswordDemo('')).toBe(false);
    });
});

describe('Validators - validatePasswordStrong', () => {
    it('should return true for strong passwords', () => {
        expect(validatePasswordStrong('Test123!')).toBe(true);
        expect(validatePasswordStrong('MyP@ssw0rd')).toBe(true);
    });

    it('should return false for weak passwords', () => {
        expect(validatePasswordStrong('password')).toBe(false); // No uppercase, number, special
        expect(validatePasswordStrong('PASSWORD')).toBe(false); // No lowercase, number, special
        expect(validatePasswordStrong('Pass123')).toBe(false);  // No special char
        expect(validatePasswordStrong('Pass!')).toBe(false);    // Too short
    });
});

describe('Validators - isRoleValid', () => {
    it('should return true for valid roles', () => {
        expect(isRoleValid('administrador')).toBe(true);
        expect(isRoleValid('jefe')).toBe(true);
        expect(isRoleValid('tecnico')).toBe(true);
    });

    it('should be case-insensitive', () => {
        expect(isRoleValid('ADMINISTRADOR')).toBe(true);
        expect(isRoleValid('Jefe')).toBe(true);
        expect(isRoleValid('TECNICO')).toBe(true);
    });

    it('should return false for invalid roles', () => {
        expect(isRoleValid('admin')).toBe(false);
        expect(isRoleValid('user')).toBe(false);
        expect(isRoleValid('')).toBe(false);
    });
});

describe('Validators - isValidFileExtension', () => {
    it('should return true for valid image extensions', () => {
        expect(isValidFileExtension('photo.jpg')).toBe(true);
        expect(isValidFileExtension('image.jpeg')).toBe(true);
        expect(isValidFileExtension('picture.png')).toBe(true);
        expect(isValidFileExtension('animation.gif')).toBe(true);
        expect(isValidFileExtension('modern.webp')).toBe(true);
    });

    it('should be case-insensitive', () => {
        expect(isValidFileExtension('photo.JPG')).toBe(true);
        expect(isValidFileExtension('image.PNG')).toBe(true);
    });

    it('should return false for invalid extensions', () => {
        expect(isValidFileExtension('document.pdf')).toBe(false);
        expect(isValidFileExtension('video.mp4')).toBe(false);
        expect(isValidFileExtension('file.txt')).toBe(false);
    });

    it('should handle files without extension', () => {
        expect(isValidFileExtension('noextension')).toBe(false);
    });
});
