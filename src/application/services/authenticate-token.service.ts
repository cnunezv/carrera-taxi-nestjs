import { InvalidTokenException } from '../../domain/exceptions/authentication.exception';
import { ActorRequest } from '../dto/request/actor.request';
import { GetUserByIdPort, TokenPort } from '../../domain/ports/out';
import { UserId } from '../../domain/value-objects';
import { AuthenticateTokenQuery } from '../dto/queries/user.queries';
import { AuthenticateTokenUseCase } from '../ports/in/authenticate-token.use-case';

/**
 * Valida el JWT de cada petición protegida. Además de revisar la firma y la expiración,
 * comprueba que el usuario siga existiendo y activo, y toma el rol actual de la base de datos:
 * si un ADMIN le cambia el rol a alguien, el cambio aplica de inmediato.
 */
export class AuthenticateTokenService implements AuthenticateTokenUseCase {
  constructor(
    private readonly tokens: TokenPort,
    private readonly getUserById: GetUserByIdPort,
  ) {}

  async execute(query: AuthenticateTokenQuery): Promise<ActorRequest> {
    const payload = await this.tokens.verify(query.token);
    if (!payload) throw new InvalidTokenException();

    const user = await this.getUserById.getById(new UserId(payload.sub));
    if (!user) throw new InvalidTokenException('El usuario del token ya no existe.');
    if (!user.canLogin()) throw new InvalidTokenException('La cuenta del token ya no está activa.');

    return { id: user.id.value, role: user.rol.value };
  }
}
