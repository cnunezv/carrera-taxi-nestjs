import { UserModel } from '../../../models/user.model';

/** Puerto de salida: listar todos los usuarios. */
export abstract class GetAllUsersPort {
  abstract getAll(): Promise<UserModel[]>;
}
