import { Actor } from '../../../domain/models/actor.model';
import { DeleteUserCommand } from '../../dto/command/user.commands';

/** Puerto de entrada: eliminar un usuario. */
export abstract class DeleteUserUseCase {
  abstract execute(command: DeleteUserCommand, actor: Actor): Promise<void>;
}
