import { countDecimals } from '../../common/utils/number.util';
import { CARRERA_TAXI_RULES } from '../constants/carrera-taxi.constants';
import { InvalidValueException } from '../exceptions/invalid-value.exception';
import { ValueObject } from './value-object';

export class Kilometros extends ValueObject<number> {
  constructor(value: number) {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      throw new InvalidValueException('kilometros', 'Los kilómetros deben ser un número.');
    }
    if (value <= 0) throw new InvalidValueException('kilometros', `Los kilómetros deben ser mayores que cero: ${value}.`);
    if (value > CARRERA_TAXI_RULES.KILOMETROS_MAX) {
      throw new InvalidValueException('kilometros', `Los kilómetros no pueden superar ${CARRERA_TAXI_RULES.KILOMETROS_MAX}.`);
    }
    if (countDecimals(value) > CARRERA_TAXI_RULES.DECIMALES) {
      throw new InvalidValueException('kilometros', 'Los kilómetros admiten como máximo dos decimales.');
    }
    super(value);
  }
}
