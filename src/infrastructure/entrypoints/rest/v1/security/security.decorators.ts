import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import { UserRole } from '../../../../../domain/constants/user-role.constants';
import { ActorRequest } from '../../../../../application/dto/request/actor.request';

export const IS_PUBLIC_KEY = 'isPublic';
export const ROLES_KEY = 'roles';

/** Marca una ruta que no necesita JWT (login, health). */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

/** Roles que pueden usar la ruta. Si no se pone, basta con estar autenticado. */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);

/** Inyecta en el controlador el usuario que hace la petición (lo deja el JwtAuthGuard). */
export const CurrentActor = createParamDecorator((_: unknown, context: ExecutionContext): ActorRequest => {
  return context.switchToHttp().getRequest().actor;
});
