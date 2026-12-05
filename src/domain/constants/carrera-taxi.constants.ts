/** Límites de las reglas del ejercicio 19 (carrera de taxi). */
export const CARRERA_TAXI_RULES = {
  NOMBRE_MIN: 3,
  NOMBRE_MAX: 100,
  BARRIO_MIN: 3,
  BARRIO_MAX: 100,
  PLACA_PATTERN: /^[A-Z]{3}[0-9]{3}$/,
  KILOMETROS_MAX: 1000,
  PASAJEROS_MIN: 1,
  PASAJEROS_MAX: 4,
  PRECIO_MAX: 10_000_000,
  DURACION_MAX_MINUTOS: 1440,
  DECIMALES: 2,
} as const;
