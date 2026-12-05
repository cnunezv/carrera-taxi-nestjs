import { Actor } from '../../../domain/models/actor.model';
import { UserResponse } from '../../dto/response/user.response';
import { UpdateUserCommand } from '../../dto/command/user.commands';

/** Puerto de entrada: actualizar un usuario. */
export abstract class UpdateUserUseCase {
  abstract execute(command: UpdateUserCommand, actor: Actor): Promise<UserResponse>;
}
