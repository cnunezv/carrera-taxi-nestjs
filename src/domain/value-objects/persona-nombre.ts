import { normalizeSpaces } from '../../common/formats/text.format';
import { CARRERA_TAXI_RULES } from '../constants/carrera-taxi.constants';
import { InvalidValueException } from '../exceptions/invalid-value.exception';
import { ValueObject } from './value-object';

/** Nombre de una persona de la carrera: el cliente o el taxista. */
export class PersonaNombre extends ValueObject<string> {
  constructor(value: string, field: 'cliente' | 'taxista') {
    const nombre = normalizeSpaces(value ?? '');
    const { NOMBRE_MIN, NOMBRE_MAX } = CARRERA_TAXI_RULES;
    if (nombre.length < NOMBRE_MIN || nombre.length > NOMBRE_MAX) {
      throw new InvalidValueException(field, `El ${field} debe tener entre ${NOMBRE_MIN} y ${NOMBRE_MAX} caracteres.`);
    }
    super(nombre);
  }
}
