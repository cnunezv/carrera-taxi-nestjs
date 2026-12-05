import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '../../../../../domain/constants/user-role.constants';
import { ForbiddenOperationException } from '../../../../../domain/exceptions/forbidden-operation.exception';
import { ActorRequest } from '../../../../../application/dto/request/actor.request';
import { IS_PUBLIC_KEY, ROLES_KEY } from './security.decorators';

/**
 * AQUÍ SE APLICAN LOS PERMISOS POR ROL. Compara el rol del usuario autenticado con los roles
 * que pide la ruta en @Roles(...). Las reglas más finas (por ejemplo, que un MEMBER solo edite
 * sus propias carreras) están en el dominio y en los casos de uso.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const targets = [context.getHandler(), context.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, targets)) return true;

    const roles = this.reflector.getAllAndOverride<UserRole[] | undefined>(ROLES_KEY, targets);
    if (!roles || roles.length === 0) return true;

    const actor: ActorRequest | undefined = context.switchToHttp().getRequest().actor;
    if (!actor || !roles.includes(actor.role)) {
      throw new ForbiddenOperationException(
        `Tu rol (${actor?.role ?? 'ninguno'}) no tiene permiso para esta operación. Roles permitidos: ${roles.join(', ')}.`,
      );
    }
    return true;
  }
}
