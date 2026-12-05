import { UserRole } from '../../../domain/constants/user-role.constants';

/**
 * Quién hace la petición. El punto de entrada lo arma con los datos del JWT ya validado
 * y lo pasa a los casos de uso que deciden permisos según el usuario.
 */
export interface ActorRequest {
  readonly id: string;
  readonly role: UserRole;
}
