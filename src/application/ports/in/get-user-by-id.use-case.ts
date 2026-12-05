import { ActorRequest } from '../../dto/request/actor.request';
import { UserResponse } from '../../dto/response/user.response';
import { GetUserByIdQuery } from '../../dto/queries/user.queries';

/** Puerto de entrada: consultar un usuario (el ADMIN a cualquiera; los demás, solo a sí mismos). */
export abstract class GetUserByIdUseCase {
  abstract execute(query: GetUserByIdQuery, actor: ActorRequest): Promise<UserResponse>;
}
