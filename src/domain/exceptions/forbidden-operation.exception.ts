import { DomainException } from './domain.exception';

/** El usuario está autenticado, pero una regla del caso no le permite la operación. */
export class ForbiddenOperationException extends DomainException {
  constructor(message: string) {
    super(message);
  }
}
