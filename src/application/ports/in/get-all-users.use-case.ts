import { UserResponse } from '../../dto/response/user.response';

/** Puerto de entrada: listar los usuarios. */
export abstract class GetAllUsersUseCase {
  abstract execute(): Promise<UserResponse[]>;
}
