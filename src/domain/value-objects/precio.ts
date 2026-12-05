import { countDecimals } from '../../common/utils/number.util';
import { CARRERA_TAXI_RULES } from '../constants/carrera-taxi.constants';
import { InvalidValueException } from '../exceptions/invalid-value.exception';
import { ValueObject } from './value-object';

/** Precio de la carrera en pesos colombianos (COP). */
export class Precio extends ValueObject<number> {
  constructor(value: number) {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      throw new InvalidValueException('precio', 'El precio debe ser un número.');
    }
    if (value <= 0) throw new InvalidValueException('precio', `El precio debe ser mayor que cero: ${value}.`);
    if (value > CARRERA_TAXI_RULES.PRECIO_MAX) {
      throw new InvalidValueException('precio', `El precio no puede superar ${CARRERA_TAXI_RULES.PRECIO_MAX} COP.`);
    }
    if (countDecimals(value) > CARRERA_TAXI_RULES.DECIMALES) {
      throw new InvalidValueException('precio', 'El precio admite como máximo dos decimales.');
    }
    super(value);
  }
}
