import { UserResponse } from '../../dto/response/user.response';
import { CreateUserCommand } from '../../dto/command/user.commands';

/** Puerto de entrada: registrar un usuario. */
export abstract class CreateUserUseCase {
  abstract execute(command: CreateUserCommand): Promise<UserResponse>;
}
