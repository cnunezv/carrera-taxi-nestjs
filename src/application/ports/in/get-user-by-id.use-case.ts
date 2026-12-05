import { Actor } from '../../../domain/models/actor.model';
import { UserResponse } from '../../dto/response/user.response';
import { GetUserByIdQuery } from '../../dto/query/user.queries';

/** Puerto de entrada: consultar un usuario (el ADMIN a cualquiera; los demás, solo a sí mismos). */
export abstract class GetUserByIdUseCase {
  abstract execute(query: GetUserByIdQuery, actor: Actor): Promise<UserResponse>;
}
