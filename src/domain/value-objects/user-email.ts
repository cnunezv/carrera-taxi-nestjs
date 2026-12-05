import { USER_RULES } from '../constants/user.constants';
import { InvalidValueException } from '../exceptions/invalid-value.exception';
import { ValueObject } from './value-object';

/** Correo del usuario. Se guarda en minúsculas para que no haya duplicados por mayúsculas. */
export class UserEmail extends ValueObject<string> {
  constructor(value: string) {
    const email = (value ?? '').trim().toLowerCase();
    if (email.length > USER_RULES.EMAIL_MAX || !USER_RULES.EMAIL_PATTERN.test(email)) {
      throw new InvalidValueException('email', `El correo no tiene un formato válido: ${value}.`);
    }
    super(email);
  }
}
