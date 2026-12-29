import { corsOriginValidator, getAllowedOrigins } from '../../config/cors';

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

    it('en desarrollo incluye orígenes locales y de staging', () => {
        process.env.NODE_ENV = 'development';
        process.env.FRONTEND_URL = '';

        const origins = getAllowedOrigins();
        expect(origins).toContain('http://localhost:5173');
        expect(origins).toContain('https://gosyt.vercel.app');
    });
});
