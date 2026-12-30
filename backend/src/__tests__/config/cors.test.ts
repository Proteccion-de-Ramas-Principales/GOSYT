import { corsOriginValidator, getAllowedOrigins } from '../../config/cors';
import { getRefreshCookieOptions } from '../../controllers/auth.Controller';

describe('Configuración CORS por entorno (cors.ts)', () => {
    const originalEnv = process.env.NODE_ENV;
    const originalFrontendUrl = process.env.FRONTEND_URL;

    afterEach(() => {
        process.env.NODE_ENV = originalEnv;
        process.env.FRONTEND_URL = originalFrontendUrl;
    });

    it('en producción permite solo FRONTEND_URL y Vercel, bloqueando localhost e IPs internas', () => {
        process.env.NODE_ENV = 'production';
        process.env.FRONTEND_URL = 'https://piloto.gosyt.app/';

        const origins = getAllowedOrigins();
        expect(origins).toEqual(['https://piloto.gosyt.app', 'https://gosyt.vercel.app']);
        expect(origins).not.toContain('http://localhost:5173');
        expect(origins).not.toContain('http://192.168.40.150:5173');

        const allowCb = jest.fn();
        corsOriginValidator('https://piloto.gosyt.app', allowCb);
        expect(allowCb).toHaveBeenCalledWith(null, true);

        const blockCb = jest.fn();
        corsOriginValidator('http://localhost:5173', blockCb);
        expect(blockCb.mock.calls[0][0]).toBeInstanceOf(Error);
    });

    it('en staging permite FRONTEND_URL y Vercel, pero bloquea orígenes de desarrollo local e IPs privadas', () => {
        process.env.NODE_ENV = 'staging';
        process.env.FRONTEND_URL = 'https://torreserver-1.tail336f63.ts.net';

        const origins = getAllowedOrigins();
        expect(origins).toEqual([
            'https://torreserver-1.tail336f63.ts.net',
            'https://gosyt.vercel.app',
        ]);
        expect(origins).not.toContain('http://localhost:5173');
        expect(origins).not.toContain('http://192.168.40.150:5173');

        const blockCb = jest.fn();
        corsOriginValidator('http://localhost:5173', blockCb);
        expect(blockCb.mock.calls[0][0]).toBeInstanceOf(Error);
    });

    it('en desarrollo incluye orígenes locales y de staging', () => {
        process.env.NODE_ENV = 'development';
        process.env.FRONTEND_URL = '';

        const origins = getAllowedOrigins();
        expect(origins).toContain('http://localhost:5173');
        expect(origins).toContain('https://gosyt.vercel.app');
    });
});

describe('Política de cookies refreshToken (A4.3.2.3)', () => {
    it('en production usa httpOnly, secure=true, sameSite=none y path=/gosyt/refresh', () => {
        expect(getRefreshCookieOptions('production', 'https://gosyt.vercel.app')).toEqual({
            httpOnly: true,
            secure: true,
            sameSite: 'none',
            path: '/gosyt/refresh',
        });
    });

    it('en staging HTTPS usa secure=true y sameSite=none para compatibilidad cross-site', () => {
        expect(
            getRefreshCookieOptions('staging', 'https://torreserver-1.tail336f63.ts.net')
        ).toEqual({
            httpOnly: true,
            secure: true,
            sameSite: 'none',
            path: '/gosyt/refresh',
        });
    });

    it('en development usa secure=false y sameSite=lax', () => {
        expect(getRefreshCookieOptions('development', 'http://localhost:5173')).toEqual({
            httpOnly: true,
            secure: false,
            sameSite: 'lax',
            path: '/gosyt/refresh',
        });
    });
});
