import { DomainException } from './domain.exception';

/** La operación choca con el estado actual de los datos (por ejemplo, una relación). */
export class BusinessRuleException extends DomainException {
  constructor(message: string) {
    super(message);
  }
}
