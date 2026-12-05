import { UserModel } from '../../../models/user.model';
import { UserId } from '../../../value-objects';

/** Puerto de salida: buscar un usuario por id. Devuelve null si no existe. */
export abstract class GetUserByIdPort {
  abstract getById(id: UserId): Promise<UserModel | null>;
}
