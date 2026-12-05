/** Roles del sistema y lo que puede hacer cada uno. */
export enum UserRole {
  ADMIN = 'ADMIN',
  MEMBER = 'MEMBER',
  REVIEWER = 'REVIEWER',
}

export const USER_ROLES = Object.values(UserRole);
