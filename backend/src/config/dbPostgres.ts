import { Sequelize } from 'sequelize-typescript';
import dotenv from 'dotenv';
import { CompanyPg } from '../models/postgreSQL/Company.pg';
import { UserPg } from '../models/postgreSQL/User.pg';
import { PlanPg } from '../models/postgreSQL/Plan.pg';
import { SubscriptionPg } from '../models/postgreSQL/Subscription.pg';
import { PaymentPg } from '../models/postgreSQL/Payment.pg';
import { WorkOrderPg } from '../models/postgreSQL/WorkOrder.pg';
import { EvidencePg } from '../models/postgreSQL/Evidence.pg';
import { WorkOrderTechnicianPg } from '../models/postgreSQL/WorkOrderTechnician.pg';
import { NotificationPg } from '../models/postgreSQL/Notification.pg';
dotenv.config();

// ─────────────────────────────────────────────────────────
//  Conexión a PostgreSQL usando Sequelize
//
//  ¿Qué es Sequelize?
//  ORM que permite trabajar con PostgreSQL usando clases
//  TypeScript sin escribir SQL manualmente.
// ─────────────────────────────────────────────────────────

const INTERNAL_PG_HOSTS = new Set(['localhost', '127.0.0.1', 'postgres', 'postgres_db', 'postgres_db_dev']);
const DEV_SYNC_ENVS = new Set(['development', 'dev', 'local']);

export const shouldRunPostgresSync = (
    nodeEnv: string | undefined = process.env.NODE_ENV
): boolean => {
    const normalizedEnv = (nodeEnv || '').trim().toLowerCase();
    return DEV_SYNC_ENVS.has(normalizedEnv);
};

export const shouldUsePostgresSsl = (
    databaseUrl: string | undefined = process.env.DATABASE_URL,
    nodeEnv: string | undefined = process.env.NODE_ENV
): boolean => {
    if (!databaseUrl) return false;
    if (process.env.PGSSLMODE === 'disable' || databaseUrl.includes('sslmode=disable')) {
        return false;
    }
    if (databaseUrl.includes('sslmode=require')) {
        return true;
    }

    const isProd = (nodeEnv || '').trim().toLowerCase() === 'production';
    if (!isProd) return false;

    try {
        const parsed = new URL(databaseUrl);
        const host = parsed.hostname.toLowerCase();
        if (INTERNAL_PG_HOSTS.has(host) || host.endsWith('.railway.internal')) {
            return false;
        }
        return true;
    } catch {
        return false;
    }
};

export const getPostgresSyncOptions = (
    nodeEnv: string | undefined = process.env.NODE_ENV
): { alter: boolean } => {
    return { alter: shouldRunPostgresSync(nodeEnv) };
};

const useSsl = shouldUsePostgresSsl();

const sequelize = process.env.DATABASE_URL 
  ? new Sequelize(process.env.DATABASE_URL, {
      dialect: 'postgres',
      logging: false,
      ...(useSsl ? {
          dialectOptions: {
              ssl: {
                  require: true,
                  rejectUnauthorized: false,
              },
          },
      } : {}),
      pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000
      },
      models: [CompanyPg, UserPg, PlanPg, SubscriptionPg, PaymentPg, WorkOrderPg, EvidencePg, WorkOrderTechnicianPg, NotificationPg]
    })
  : new Sequelize({
    dialect: 'postgres',
    host: process.env.POSTGRES_HOST || 'localhost',
    port: Number(process.env.POSTGRES_PORT) || 5432,
    username: process.env.POSTGRES_USER || 'gosyt_user',
    password: process.env.POSTGRES_PASSWORD || 'gosyt_pass',
    database: process.env.POSTGRES_DB || 'gosyt_db',
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    models: [
        CompanyPg,
        UserPg,
        PlanPg,
        SubscriptionPg,
        PaymentPg,
        WorkOrderPg,
        EvidencePg,
        WorkOrderTechnicianPg,
        NotificationPg,
    ],
    logging: false,
});

// ─────────────────────────────────────────────────────────
//  Función para conectar y sincronizar la BD
//
//  sequelize.authenticate() → verifica que la conexión funcione
//  sequelize.sync({ alter: true }) → crea/actualiza tablas automáticamente
//
//  { alter: true } → modifica tablas existentes si los modelos cambian
//  { force: true } → BORRA y recrea todo (solo para desarrollo inicial)
// ─────────────────────────────────────────────────────────

export const connectPostgres = async (): Promise<void> => {
    try {
        await sequelize.authenticate();
        console.log('✅ PostgreSQL conectado correctamente');

        if (shouldRunPostgresSync()) {
            await sequelize.sync(getPostgresSyncOptions());
            console.log('✅ Tablas PostgreSQL sincronizadas (entorno de desarrollo)');
        }
    } catch (error) {
        console.error('❌ Error conectando a PostgreSQL:', error);
        throw error;
    }
};

export default sequelize;
