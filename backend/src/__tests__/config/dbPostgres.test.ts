import { getPostgresSyncOptions, shouldUsePostgresSsl } from '../../config/dbPostgres';

describe('Configuración PostgreSQL para producción (dbPostgres.ts)', () => {
    it('habilita SSL para URLs públicas en producción y lo omite en redes internas/desarrollo', () => {
        expect(shouldUsePostgresSsl('postgresql://user:pass@roundhouse.proxy.rlwy.net:5432/railway', 'production')).toBe(true);
        expect(shouldUsePostgresSsl('postgresql://user:pass@postgres.railway.internal:5432/railway', 'production')).toBe(false);
        expect(shouldUsePostgresSsl('postgresql://user:pass@localhost:5432/gosyt_db', 'production')).toBe(false);
        expect(shouldUsePostgresSsl('postgresql://user:pass@roundhouse.proxy.rlwy.net:5432/railway', 'development')).toBe(false);
        expect(shouldUsePostgresSsl(undefined, 'production')).toBe(false);
    });

    it('desactiva alter:true en producción salvo que DB_SYNC_ALTER=true sea explícito', () => {
        expect(getPostgresSyncOptions('production', undefined)).toEqual({ alter: false });
        expect(getPostgresSyncOptions('production', 'false')).toEqual({ alter: false });
        expect(getPostgresSyncOptions('production', 'true')).toEqual({ alter: true });
        expect(getPostgresSyncOptions('development', undefined)).toEqual({ alter: true });
    });
});
