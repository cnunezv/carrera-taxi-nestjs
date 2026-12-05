/** Estados de una cuenta. Solo las cuentas ACTIVE pueden iniciar sesión. */
export enum UserStatus {
  ACTIVE = 'ACTIVE',
  PENDING = 'PENDING',
  INACTIVE = 'INACTIVE',
}

export const USER_STATUSES = Object.values(UserStatus);
