import { USER_RULES } from '../constants/user.constants';
import { InvalidValueException } from '../exceptions/invalid-value.exception';
import { ValueObject } from './value-object';

/**
 * Contraseña en texto plano, solo mientras llega del usuario y se convierte en hash.
 * Nunca se guarda ni se devuelve en una respuesta.
 */
export class UserPassword extends ValueObject<string> {
  constructor(value: string) {
    const password = value ?? '';
    if (password.length < USER_RULES.PASSWORD_MIN || password.length > USER_RULES.PASSWORD_MAX) {
      throw new InvalidValueException(
        'password',
        `La contraseña debe tener entre ${USER_RULES.PASSWORD_MIN} y ${USER_RULES.PASSWORD_MAX} caracteres.`,
      );
    }
    if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      throw new InvalidValueException('password', 'La contraseña debe tener al menos una letra y un número.');
    }
    super(password);
  }

  override toString(): string {
    return '********';
  }
}

/** Hash de la contraseña, que es lo único que se guarda en la base de datos. */
export class PasswordHash extends ValueObject<string> {
  constructor(value: string) {
    if (!value || value.length < 20) throw new InvalidValueException('password', 'El hash de la contraseña no es válido.');
    super(value);
  }

  override toString(): string {
    return '********';
  }
}
