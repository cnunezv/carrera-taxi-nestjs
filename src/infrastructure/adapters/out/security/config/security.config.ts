/** Configuración de seguridad leída de variables de entorno. */
export interface SecurityConfig {
  jwtSecret: string;
  jwtExpiresInSeconds: number;
  bcryptRounds: number;
}

export const buildSecurityConfig = (env: NodeJS.ProcessEnv = process.env): SecurityConfig => {
  const jwtSecret = env.JWT_SECRET ?? '';
  if (jwtSecret.length < 16) {
    throw new Error('Falta la variable JWT_SECRET o es muy corta (mínimo 16 caracteres).');
  }
  return {
    jwtSecret,
    jwtExpiresInSeconds: Number(env.JWT_EXPIRES_IN_SECONDS ?? 3600),
    bcryptRounds: Number(env.BCRYPT_ROUNDS ?? 10),
  };
};

export const SECURITY_CONFIG = Symbol('SECURITY_CONFIG');
