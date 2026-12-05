import { generateUuid, isUuid } from '../../common/helpers/uuid.helper';
import { InvalidValueException } from '../exceptions/invalid-value.exception';
import { ValueObject } from './value-object';

/** Identificador UUID de un usuario. */
export class UserId extends ValueObject<string> {
  constructor(value: string) {
    const id = (value ?? '').trim().toLowerCase();
    if (!isUuid(id)) throw new InvalidValueException('id', `El id del usuario no es un UUID válido: ${value}.`);
    super(id);
  }

  static generate(): UserId {
    return new UserId(generateUuid());
  }
}

/** Identificador UUID de una carrera de taxi. */
export class CarreraTaxiId extends ValueObject<string> {
  constructor(value: string) {
    const id = (value ?? '').trim().toLowerCase();
    if (!isUuid(id)) throw new InvalidValueException('id', `El id de la carrera no es un UUID válido: ${value}.`);
    super(id);
  }

  static generate(): CarreraTaxiId {
    return new CarreraTaxiId(generateUuid());
  }
}
