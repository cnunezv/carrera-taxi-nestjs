import { CARRERA_TAXI_RULES } from '../constants/carrera-taxi.constants';
import { InvalidValueException } from '../exceptions/invalid-value.exception';
import { ValueObject } from './value-object';

/** Pasajeros de la carrera: de 1 a 4, que es lo que cabe en un taxi. */
export class CantidadPasajeros extends ValueObject<number> {
  constructor(value: number) {
    const { PASAJEROS_MIN, PASAJEROS_MAX } = CARRERA_TAXI_RULES;
    if (!Number.isInteger(value) || value < PASAJEROS_MIN || value > PASAJEROS_MAX) {
      throw new InvalidValueException(
        'cantidadPasajeros',
        `La cantidad de pasajeros debe estar entre ${PASAJEROS_MIN} y ${PASAJEROS_MAX}: ${value}.`,
      );
    }
    super(value);
  }
}
