import { UserModel } from '../../../models/user.model';
import { UserEmail } from '../../../value-objects';

/** Puerto de salida: buscar un usuario por correo. Devuelve null si no existe. */
export abstract class GetUserByEmailPort {
  abstract getByEmail(email: UserEmail): Promise<UserModel | null>;
}
