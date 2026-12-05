import { USER_STATUSES, UserStatus } from '../constants/user-status.constants';
import { InvalidValueException } from '../exceptions/invalid-value.exception';
import { ValueObject } from './value-object';

export class UserStatusValue extends ValueObject<UserStatus> {
  constructor(value: string) {
    const status = (value ?? '').trim().toUpperCase() as UserStatus;
    if (!USER_STATUSES.includes(status)) {
      throw new InvalidValueException('estado', `El estado debe ser uno de: ${USER_STATUSES.join(', ')}.`);
    }
    super(status);
  }

  isActive(): boolean {
    return this.value === UserStatus.ACTIVE;
  }
}
