import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthenticateTokenUseCase } from '../../../../../application/ports/in/authenticate-token.use-case';
import { InvalidTokenException } from '../../../../../domain/exceptions/authentication.exception';
import { IS_PUBLIC_KEY } from './security.decorators';

/**
 * AQUÍ SE VALIDA EL JWT. Se aplica a todas las rutas (APP_GUARD) salvo las marcadas con @Public().
 * Lee el encabezado "Authorization: Bearer <token>" y le pide al caso de uso que lo valide.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authenticateToken: AuthenticateTokenUseCase,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [context.getHandler(), context.getClass()]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest();
    const header: string | undefined = request.headers?.authorization;
    const [scheme, token] = (header ?? '').split(' ');
    if (scheme?.toLowerCase() !== 'bearer' || !token) {
      throw new InvalidTokenException('Falta el token. Envía el encabezado Authorization: Bearer <token>.');
    }

    request.actor = await this.authenticateToken.execute({ token });
    return true;
  }
}
