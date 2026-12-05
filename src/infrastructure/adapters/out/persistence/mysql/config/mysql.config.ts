import { PoolOptions } from 'mysql2/promise';

/** Lee de las variables de entorno la conexión a MySQL. Acepta las variables MYSQL_ADDON_* de Clever Cloud. */
export const buildMySqlPoolOptions = (env: NodeJS.ProcessEnv = process.env): PoolOptions => {
  const pick = (name: string, cleverName: string, fallback?: string): string | undefined =>
    env[name] || env[cleverName] || fallback;

  return {
    host: pick('DB_HOST', 'MYSQL_ADDON_HOST', 'localhost'),
    port: Number(pick('DB_PORT', 'MYSQL_ADDON_PORT', '3306')),
    user: pick('DB_USER', 'MYSQL_ADDON_USER', 'root'),
    password: pick('DB_PASSWORD', 'MYSQL_ADDON_PASSWORD', ''),
    database: pick('DB_NAME', 'MYSQL_ADDON_DB', 'carrera_taxi'),
    // El plan gratuito de Clever Cloud admite 5 conexiones; dejamos margen.
    connectionLimit: Number(env.DB_POOL_SIZE ?? 3),
    waitForConnections: true,
    timezone: 'Z',
    decimalNumbers: true,
    charset: 'utf8mb4',
    enableKeepAlive: true,
  };
};

export const MYSQL_POOL = Symbol('MYSQL_POOL');
