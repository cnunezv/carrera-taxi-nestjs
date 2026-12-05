import { Actor } from '../../../domain/models/actor.model';
import { AuthenticateTokenQuery } from '../../dto/query/user.queries';

/** Puerto de entrada: validar un JWT y devolver quién hace la petición. */
export abstract class AuthenticateTokenUseCase {
  abstract execute(query: AuthenticateTokenQuery): Promise<Actor>;
}
