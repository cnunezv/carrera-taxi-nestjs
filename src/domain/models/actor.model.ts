import { UserRole } from '../constants/user-role.constants';

/** Quién está haciendo la operación. Lo arma el punto de entrada a partir del JWT. */
export interface Actor {
  readonly id: string;
  readonly role: UserRole;
}

export const isAdmin = (actor: Actor): boolean => actor.role === UserRole.ADMIN;
