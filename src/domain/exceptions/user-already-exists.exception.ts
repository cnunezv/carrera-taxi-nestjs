import { DomainException } from './domain.exception';

export class UserAlreadyExistsException extends DomainException {
  constructor(email: string) {
    super(`Ya existe un usuario con el correo ${email}.`);
  }
}
