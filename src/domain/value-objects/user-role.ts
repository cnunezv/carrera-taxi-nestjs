import { USER_ROLES, UserRole } from '../constants/user-role.constants';
import { InvalidValueException } from '../exceptions/invalid-value.exception';
import { ValueObject } from './value-object';

export class UserRoleValue extends ValueObject<UserRole> {
  constructor(value: string) {
    const role = (value ?? '').trim().toUpperCase() as UserRole;
    if (!USER_ROLES.includes(role)) {
      throw new InvalidValueException('rol', `El rol debe ser uno de: ${USER_ROLES.join(', ')}.`);
    }
    super(role);
  }

  isAdmin(): boolean {
    return this.value === UserRole.ADMIN;
  }
}
