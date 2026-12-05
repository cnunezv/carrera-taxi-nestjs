import { normalizeSpaces } from '../../common/formats/text.format';
import { CARRERA_TAXI_RULES } from '../constants/carrera-taxi.constants';
import { InvalidValueException } from '../exceptions/invalid-value.exception';
import { ValueObject } from './value-object';

export class Barrio extends ValueObject<string> {
  constructor(value: string, field: 'barrioInicio' | 'barrioLlegada') {
    const barrio = normalizeSpaces(value ?? '');
    const { BARRIO_MIN, BARRIO_MAX } = CARRERA_TAXI_RULES;
    if (barrio.length < BARRIO_MIN || barrio.length > BARRIO_MAX) {
      throw new InvalidValueException(field, `El barrio debe tener entre ${BARRIO_MIN} y ${BARRIO_MAX} caracteres.`);
    }
    super(barrio);
  }

  /** Dos barrios son el mismo sin importar mayúsculas ni tildes. */
  isSameAs(other: Barrio): boolean {
    const key = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    return key(this.value) === key(other.value);
  }
}
