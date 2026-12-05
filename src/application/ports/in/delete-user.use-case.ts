import { ActorRequest } from '../../dto/request/actor.request';
import { DeleteUserCommand } from '../../dto/command/user.commands';

/** Puerto de entrada: eliminar un usuario. */
export abstract class DeleteUserUseCase {
  abstract execute(command: DeleteUserCommand, actor: ActorRequest): Promise<void>;
}
