import { DomainException } from './domain.exception';

/** Correo o contraseña incorrectos. El mensaje no dice cuál de los dos falló. */
export class InvalidCredentialsException extends DomainException {
  constructor() {
    super('Correo o contraseña incorrectos.');
  }
}

/** La cuenta existe pero no está activa (PENDING o INACTIVE). */
export class UserNotActiveException extends DomainException {
  constructor() {
    super('La cuenta no está activa. Contacta al administrador.');
  }
}

/** El token no es válido, expiró o pertenece a un usuario que ya no puede entrar. */
export class InvalidTokenException extends DomainException {
  constructor(message = 'El token no es válido o expiró.') {
    super(message);
  }
}
