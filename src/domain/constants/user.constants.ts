/** Límites de las reglas de los usuarios. */
export const USER_RULES = {
  NOMBRE_MIN: 3,
  NOMBRE_MAX: 100,
  EMAIL_MAX: 150,
  EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  PASSWORD_MIN: 8,
  // bcrypt solo usa los primeros 72 bytes de la contraseña
  PASSWORD_MAX: 72,
} as const;
