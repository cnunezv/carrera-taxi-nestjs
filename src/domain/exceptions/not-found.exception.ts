import { DomainException } from './domain.exception';

export class UserNotFoundException extends DomainException {
  constructor(id: string) {
    super(`No existe un usuario con id ${id}.`);
  }
}

export class CarreraTaxiNotFoundException extends DomainException {
  constructor(id: string) {
    super(`No existe una carrera de taxi con id ${id}.`);
  }
}
