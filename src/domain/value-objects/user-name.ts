import { normalizeSpaces } from '../../common/formats/text.format';
import { USER_RULES } from '../constants/user.constants';
import { InvalidValueException } from '../exceptions/invalid-value.exception';
import { ValueObject } from './value-object';

export class UserName extends ValueObject<string> {
  constructor(value: string) {
    const name = normalizeSpaces(value ?? '');
    if (name.length < USER_RULES.NOMBRE_MIN || name.length > USER_RULES.NOMBRE_MAX) {
      throw new InvalidValueException(
        'nombre',
        `El nombre debe tener entre ${USER_RULES.NOMBRE_MIN} y ${USER_RULES.NOMBRE_MAX} caracteres.`,
      );
    }
    super(name);
  }
}
