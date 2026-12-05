import { ForbiddenOperationException } from '../../domain/exceptions/forbidden-operation.exception';
import { UserNotFoundException } from '../../domain/exceptions/not-found.exception';
import { isAdmin } from '../../domain/models/actor.model';
import { ActorRequest } from '../dto/request/actor.request';
import { GetUserByIdPort } from '../../domain/ports/out';
import { UserId } from '../../domain/value-objects';
import { GetUserByIdQuery } from '../dto/queries/user.queries';
import { UserResponse } from '../dto/response/user.response';
import { UserApplicationMapper } from '../mappers/user-application.mapper';
import { GetUserByIdUseCase } from '../ports/in/get-user-by-id.use-case';

export class GetUserByIdService implements GetUserByIdUseCase {
  constructor(private readonly getUserById: GetUserByIdPort) {}

  async execute(query: GetUserByIdQuery, actor: ActorRequest): Promise<UserResponse> {
    const id = new UserId(query.id);
    // Regla de permisos: solo el ADMIN consulta a otros usuarios.
    if (!isAdmin(actor) && actor.id !== id.value) {
      throw new ForbiddenOperationException('Solo puedes consultar tu propio usuario.');
    }
    const user = await this.getUserById.getById(id);
    if (!user) throw new UserNotFoundException(id.value);
    return UserApplicationMapper.toResponse(user);
  }
}
