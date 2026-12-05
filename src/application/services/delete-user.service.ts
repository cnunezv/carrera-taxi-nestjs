import { BusinessRuleException } from '../../domain/exceptions/business-rule.exception';
import { ForbiddenOperationException } from '../../domain/exceptions/forbidden-operation.exception';
import { UserNotFoundException } from '../../domain/exceptions/not-found.exception';
import { ActorRequest } from '../dto/request/actor.request';
import { CountCarrerasTaxiByUserPort, DeleteUserPort, GetUserByIdPort } from '../../domain/ports/out';
import { UserId } from '../../domain/value-objects';
import { DeleteUserCommand } from '../dto/command/user.commands';
import { DeleteUserUseCase } from '../ports/in/delete-user.use-case';

export class DeleteUserService implements DeleteUserUseCase {
  constructor(
    private readonly getUserById: GetUserByIdPort,
    private readonly countCarrerasByUser: CountCarrerasTaxiByUserPort,
    private readonly deleteUser: DeleteUserPort,
  ) {}

  async execute(command: DeleteUserCommand, actor: ActorRequest): Promise<void> {
    const id = new UserId(command.id);
    if (actor.id === id.value) throw new ForbiddenOperationException('No puedes eliminar tu propia cuenta.');

    const user = await this.getUserById.getById(id);
    if (!user) throw new UserNotFoundException(id.value);

    // Regla de la relación usuario → carreras: no se borra a quien tiene carreras registradas,
    // porque se perdería quién las registró. En ese caso se desactiva la cuenta.
    const carreras = await this.countCarrerasByUser.countByUser(id);
    if (carreras > 0) {
      throw new BusinessRuleException(
        `El usuario tiene ${carreras} carrera(s) registrada(s) y no se puede eliminar. Cambia su estado a INACTIVE.`,
      );
    }

    await this.deleteUser.delete(id);
  }
}
