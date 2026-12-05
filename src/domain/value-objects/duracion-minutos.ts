import { CARRERA_TAXI_RULES } from '../constants/carrera-taxi.constants';
import { InvalidValueException } from '../exceptions/invalid-value.exception';
import { ValueObject } from './value-object';

/** Duración de la carrera en minutos enteros, como máximo un día. */
export class DuracionMinutos extends ValueObject<number> {
  constructor(value: number) {
    if (!Number.isInteger(value) || value <= 0 || value > CARRERA_TAXI_RULES.DURACION_MAX_MINUTOS) {
      throw new InvalidValueException(
        'duracionMinutos',
        `La duración debe ser un número entero de minutos entre 1 y ${CARRERA_TAXI_RULES.DURACION_MAX_MINUTOS}: ${value}.`,
      );
    }
    super(value);
  }
}
