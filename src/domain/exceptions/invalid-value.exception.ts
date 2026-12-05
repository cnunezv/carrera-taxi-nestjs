import { DomainException } from './domain.exception';

/** Un dato no cumple una regla del caso (lo lanzan los value objects). */
export class InvalidValueException extends DomainException {
  constructor(
    readonly field: string,
    message: string,
  ) {
    super(message);
  }
}
