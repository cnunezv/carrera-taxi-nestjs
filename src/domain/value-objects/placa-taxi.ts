import { CARRERA_TAXI_RULES } from '../constants/carrera-taxi.constants';
import { InvalidValueException } from '../exceptions/invalid-value.exception';
import { ValueObject } from './value-object';

/**
 * Placa del taxi. Regla: placa colombiana de servicio público, tres letras y tres números (ABC123).
 * Se normaliza: "uak-512" queda como "UAK512".
 */
export class PlacaTaxi extends ValueObject<string> {
  constructor(value: string) {
    const placa = (value ?? '').replace(/[\s-]/g, '').toUpperCase();
    if (!placa) throw new InvalidValueException('taxi', 'La placa del taxi es obligatoria.');
    if (!CARRERA_TAXI_RULES.PLACA_PATTERN.test(placa)) {
      throw new InvalidValueException('taxi', `La placa del taxi "${placa}" no es válida. Formato esperado: ABC123.`);
    }
    super(placa);
  }
}
