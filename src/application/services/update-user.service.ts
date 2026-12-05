import { ForbiddenOperationException } from '../../domain/exceptions/forbidden-operation.exception';
import { UserNotFoundException } from '../../domain/exceptions/not-found.exception';
import { UserAlreadyExistsException } from '../../domain/exceptions/user-already-exists.exception';
import { isAdmin } from '../../domain/models/actor.model';
import { ActorRequest } from '../dto/request/actor.request';
import { GetUserByEmailPort, GetUserByIdPort, PasswordHasherPort, UpdateUserPort } from '../../domain/ports/out';
import { UserEmail, UserId, UserName, UserPassword, UserRoleValue, UserStatusValue } from '../../domain/value-objects';
import { UpdateUserCommand } from '../dto/command/user.commands';
import { UserResponse } from '../dto/response/user.response';
import { UserApplicationMapper } from '../mappers/user-application.mapper';
import { UpdateUserUseCase } from '../ports/in/update-user.use-case';

export class UpdateUserService implements UpdateUserUseCase {
  constructor(
    private readonly getUserById: GetUserByIdPort,
    private readonly getUserByEmail: GetUserByEmailPort,
    private readonly updateUser: UpdateUserPort,
    private readonly passwordHasher: PasswordHasherPort,
  ) {}

  async execute(command: UpdateUserCommand, actor: ActorRequest): Promise<UserResponse> {
    const id = new UserId(command.id);
    const actorIsAdmin = isAdmin(actor);

    // Reglas de permisos: cada usuario puede editar sus datos; solo el ADMIN edita a otros
    // y solo el ADMIN cambia roles o estados.
    if (!actorIsAdmin && actor.id !== id.value) {
      throw new ForbiddenOperationException('Solo puedes modificar tu propio usuario.');
    }
    if (!actorIsAdmin && (command.rol !== undefined || command.estado !== undefined)) {
      throw new ForbiddenOperationException('Solo un ADMIN puede cambiar el rol o el estado de una cuenta.');
    }

    const current = await this.getUserById.getById(id);
    if (!current) throw new UserNotFoundException(id.value);

    const email = command.email !== undefined ? new UserEmail(command.email) : undefined;
    if (email && !email.equals(current.email)) {
      const other = await this.getUserByEmail.getByEmail(email);
      if (other && !other.id.equals(current.id)) throw new UserAlreadyExistsException(email.value);
    }

    // Un ADMIN no puede quitarse a sí mismo el rol ni desactivarse: el sistema se quedaría sin administrador.
    const rol = command.rol !== undefined ? new UserRoleValue(command.rol) : undefined;
    const estado = command.estado !== undefined ? new UserStatusValue(command.estado) : undefined;
    if (actor.id === id.value && ((rol && !rol.isAdmin()) || (estado && !estado.isActive()))) {
      throw new ForbiddenOperationException('No puedes quitarte el rol de ADMIN ni desactivar tu propia cuenta.');
    }

    const updated = current.update({
      nombre: command.nombre !== undefined ? new UserName(command.nombre) : undefined,
      email,
      passwordHash: command.password !== undefined ? await this.passwordHasher.hash(new UserPassword(command.password)) : undefined,
      rol,
      estado,
    });

    return UserApplicationMapper.toResponse(await this.updateUser.update(updated));
  }
}
