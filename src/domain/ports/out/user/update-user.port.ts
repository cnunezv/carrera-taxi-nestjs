import { UserModel } from '../../../models/user.model';

/** Puerto de salida: guardar los cambios de un usuario existente. */
export abstract class UpdateUserPort {
  abstract update(user: UserModel): Promise<UserModel>;
}
