import { UserModel } from '../../../models/user.model';

/** Puerto de salida: guardar un usuario nuevo. */
export abstract class SaveUserPort {
  abstract save(user: UserModel): Promise<UserModel>;
}
