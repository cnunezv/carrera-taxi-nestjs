import { ActorRequest } from '../../dto/request/actor.request';
import { AuthenticateTokenQuery } from '../../dto/queries/user.queries';

/** Puerto de entrada: validar un JWT y devolver quién hace la petición. */
export abstract class AuthenticateTokenUseCase {
  abstract execute(query: AuthenticateTokenQuery): Promise<ActorRequest>;
}
