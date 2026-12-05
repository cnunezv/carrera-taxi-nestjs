import { CreateUserCommand, UpdateUserCommand } from '../../../../../application/dto/command/user.commands';
import { LoginResponse, UserResponse } from '../../../../../application/dto/response/user.response';
import { CreateUserRequest, UpdateUserRequest } from '../dto/request/user.requests';
import { LoginRestResponse, UserRestResponse } from '../dto/response/user.rest-response';

export class UserRestMapper {
  static toCreateCommand(request: CreateUserRequest): CreateUserCommand {
    return { nombre: request.nombre, email: request.email, password: request.password, rol: request.rol, estado: request.estado };
  }

  static toUpdateCommand(id: string, request: UpdateUserRequest): UpdateUserCommand {
    return { id, ...request };
  }

  static toResponse(user: UserResponse): UserRestResponse {
    return {
      id: user.id,
      nombre: user.nombre,
      email: user.email,
      rol: user.rol,
      estado: user.estado,
      creadoEn: user.creadoEn.toISOString(),
      actualizadoEn: user.actualizadoEn.toISOString(),
    };
  }

  static toLoginResponse(login: LoginResponse): LoginRestResponse {
    return {
      accessToken: login.accessToken,
      tokenType: login.tokenType,
      expiresIn: login.expiresIn,
      usuario: UserRestMapper.toResponse(login.usuario),
    };
  }
}
